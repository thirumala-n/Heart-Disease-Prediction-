"""
Model training, cross-validation benchmarking, hyperparameter selection,
and pipeline serialization for HeartWise AI.
"""

import os
import sys
import json
import datetime
from typing import Dict, Any, Tuple
import joblib
import numpy as np
import pandas as pd
from sklearn.model_selection import StratifiedKFold, cross_validate
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.svm import SVC
from sklearn.neighbors import KNeighborsClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    confusion_matrix,
    classification_report,
    roc_curve,
)

# Ensure backend modules can be imported
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

try:
    from backend.ml.schema import (
        CANONICAL_FEATURES,
        CONTINUOUS_FEATURES,
        CATEGORICAL_FEATURES,
        TARGET_COLUMN,
        TARGET_LABELS,
        FEATURE_SPECS,
    )
    from backend.ml.data import load_and_validate_data, get_stratified_split
except ImportError:
    from ml.schema import (
        CANONICAL_FEATURES,
        CONTINUOUS_FEATURES,
        CATEGORICAL_FEATURES,
        TARGET_COLUMN,
        TARGET_LABELS,
        FEATURE_SPECS,
    )
    from ml.data import load_and_validate_data, get_stratified_split


def build_preprocessor() -> ColumnTransformer:
    """
    Constructs an explicit ColumnTransformer that scales continuous features
    and one-hot encodes categorical attributes without data leakage.
    """
    return ColumnTransformer(
        transformers=[
            ("num", StandardScaler(), CONTINUOUS_FEATURES),
            ("cat", OneHotEncoder(handle_unknown="ignore", sparse_output=False), CATEGORICAL_FEATURES),
        ],
        remainder="drop",
    )


def define_candidate_models(random_state: int = 42) -> Dict[str, Any]:
    """
    Instantiates candidate classifiers wrapped inside standard pipelines.
    """
    preprocessor = build_preprocessor()

    candidates = {
        "Logistic Regression": Pipeline([
            ("preprocessor", preprocessor),
            ("classifier", LogisticRegression(C=0.5, max_iter=1000, random_state=random_state)),
        ]),
        "Support Vector Classifier": Pipeline([
            ("preprocessor", preprocessor),
            ("classifier", SVC(C=1.0, kernel="rbf", probability=True, random_state=random_state)),
        ]),
        "K-Nearest Neighbors": Pipeline([
            ("preprocessor", preprocessor),
            ("classifier", KNeighborsClassifier(n_neighbors=7, weights="distance")),
        ]),
        "Decision Tree": Pipeline([
            ("preprocessor", preprocessor),
            ("classifier", DecisionTreeClassifier(max_depth=4, min_samples_split=6, random_state=random_state)),
        ]),
        "Random Forest": Pipeline([
            ("preprocessor", preprocessor),
            ("classifier", RandomForestClassifier(n_estimators=100, max_depth=5, min_samples_split=4, random_state=random_state)),
        ]),
        "Gradient Boosting": Pipeline([
            ("preprocessor", preprocessor),
            ("classifier", GradientBoostingClassifier(n_estimators=80, max_depth=3, learning_rate=0.05, random_state=random_state)),
        ]),
    }
    return candidates


def run_training_pipeline(
    data_path: str = None,
    test_size: float = 0.20,
    cv_folds: int = 5,
    random_state: int = 42,
    output_dir: str = None,
) -> Dict[str, Any]:
    """
    Executes the reproducible training and validation workflow:
    1. Loads and deduplicates source data.
    2. Performs stratified split into training (80%) and held-out test (20%).
    3. Runs 5-fold cross-validation solely on training data across 6 candidate algorithms.
    4. Evaluates and selects champion model based on validation metrics.
    5. Evaluates models on the held-out test set.
    6. Persists fitted champion pipeline and structured metadata.
    """
    if output_dir is None:
        output_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

    models_dir = os.path.join(output_dir, "models")
    artifacts_dir = os.path.join(output_dir, "artifacts")
    os.makedirs(models_dir, exist_ok=True)
    os.makedirs(artifacts_dir, exist_ok=True)

    # 1. Load data
    df, data_metadata = load_and_validate_data(filepath=data_path, deduplicate=True)
    X_train, X_test, y_train, y_test = get_stratified_split(
        df, test_size=test_size, random_state=random_state
    )

    n_train = len(X_train)
    n_test = len(X_test)

    # 2. Candidate benchmarking with CV
    candidates = define_candidate_models(random_state=random_state)
    cv = StratifiedKFold(n_splits=cv_folds, shuffle=True, random_state=random_state)
    scoring = {
        "accuracy": "accuracy",
        "precision": "precision",
        "recall": "recall",
        "f1": "f1",
        "roc_auc": "roc_auc",
    }

    model_comparisons = []
    trained_pipelines = {}

    for name, pipeline in candidates.items():
        # Cross-validation strictly on training data
        cv_results = cross_validate(pipeline, X_train, y_train, cv=cv, scoring=scoring)

        # Fit on entire training partition
        pipeline.fit(X_train, y_train)
        trained_pipelines[name] = pipeline

        # Test set evaluation
        y_test_pred = pipeline.predict(X_test)
        if hasattr(pipeline, "predict_proba"):
            y_test_proba = pipeline.predict_proba(X_test)[:, 1]
            test_roc_auc = float(roc_auc_score(y_test, y_test_proba))
        else:
            y_test_proba = None
            test_roc_auc = None

        cm = confusion_matrix(y_test, y_test_pred)
        tn, fp, fn, tp = cm.ravel()
        specificity = float(tn / (tn + fp)) if (tn + fp) > 0 else 0.0

        model_comparisons.append({
            "model_name": name,
            "cv_accuracy_mean": float(np.mean(cv_results["test_accuracy"])),
            "cv_accuracy_std": float(np.std(cv_results["test_accuracy"])),
            "cv_f1_mean": float(np.mean(cv_results["test_f1"])),
            "cv_f1_std": float(np.std(cv_results["test_f1"])),
            "cv_roc_auc_mean": float(np.mean(cv_results["test_roc_auc"])),
            "cv_roc_auc_std": float(np.std(cv_results["test_roc_auc"])),
            "test_accuracy": float(accuracy_score(y_test, y_test_pred)),
            "test_precision": float(precision_score(y_test, y_test_pred)),
            "test_recall": float(recall_score(y_test, y_test_pred)),
            "test_specificity": specificity,
            "test_f1": float(f1_score(y_test, y_test_pred)),
            "test_roc_auc": test_roc_auc,
        })

    # 3. Select champion model based on cross-validation F1 and ROC-AUC
    # We prioritize CV performance to avoid test-set snooping
    champion_summary = max(
        model_comparisons,
        key=lambda m: (m["cv_f1_mean"] + m["cv_roc_auc_mean"]) / 2,
    )
    champion_name = champion_summary["model_name"]
    champion_pipeline = trained_pipelines[champion_name]

    # 4. Detailed evaluation for champion model
    y_test_pred = champion_pipeline.predict(X_test)
    y_test_proba = champion_pipeline.predict_proba(X_test)[:, 1]

    cm = confusion_matrix(y_test, y_test_pred)
    tn, fp, fn, tp = cm.ravel()
    specificity = float(tn / (tn + fp)) if (tn + fp) > 0 else 0.0

    fpr, tpr, thresholds = roc_curve(y_test, y_test_proba)
    roc_points = [
        {
            "fpr": round(float(f), 4),
            "tpr": round(float(t), 4),
            "threshold": round(float(1.0 if np.isinf(th) else th), 4),
        }
        for f, t, th in zip(fpr, tpr, thresholds)
    ]

    report = classification_report(y_test, y_test_pred, output_dict=True)

    champion_metrics = {
        "model_name": champion_name,
        "sample_size": {
            "total_deduplicated_patients": len(df),
            "train_observations": n_train,
            "test_observations": n_test,
            "cv_folds": cv_folds,
            "test_split_ratio": test_size,
        },
        "test_metrics": {
            "accuracy": float(accuracy_score(y_test, y_test_pred)),
            "precision": float(precision_score(y_test, y_test_pred)),
            "recall": float(recall_score(y_test, y_test_pred)),
            "specificity": specificity,
            "f1_score": float(f1_score(y_test, y_test_pred)),
            "roc_auc": float(roc_auc_score(y_test, y_test_proba)),
        },
        "cv_validation_metrics": {
            "cv_accuracy_mean": champion_summary["cv_accuracy_mean"],
            "cv_accuracy_std": champion_summary["cv_accuracy_std"],
            "cv_f1_mean": champion_summary["cv_f1_mean"],
            "cv_f1_std": champion_summary["cv_f1_std"],
            "cv_roc_auc_mean": champion_summary["cv_roc_auc_mean"],
            "cv_roc_auc_std": champion_summary["cv_roc_auc_std"],
        },
        "confusion_matrix": {
            "true_negatives": int(tn),
            "false_positives": int(fp),
            "false_negatives": int(fn),
            "true_positives": int(tp),
            "matrix": [[int(tn), int(fp)], [int(fn), int(tp)]],
            "labels": ["No Disease (0)", "Disease Present (1)"],
        },
        "classification_report": report,
        "roc_curve": {
            "auc": float(roc_auc_score(y_test, y_test_proba)),
            "points": roc_points,
        },
        "model_comparisons": model_comparisons,
    }

    # 5. Serialization of pipeline & artifacts
    model_save_path = os.path.join(models_dir, "heart_pipeline.joblib")
    joblib.dump(champion_pipeline, model_save_path)

    metrics_save_path = os.path.join(artifacts_dir, "metrics.json")
    with open(metrics_save_path, "w", encoding="utf-8") as f:
        json.dump(champion_metrics, f, indent=2)

    timestamp = datetime.datetime.now(datetime.timezone.utc).isoformat()
    metadata = {
        "model_name": f"HeartWise AI ({champion_name})",
        "champion_algorithm": champion_name,
        "model_version": "2.0.0",
        "training_timestamp_utc": timestamp,
        "environment": {
            "python_version": sys.version,
            "scikit_learn_version": joblib.__version__,
        },
        "dataset_metadata": data_metadata,
        "canonical_features": CANONICAL_FEATURES,
        "continuous_features": CONTINUOUS_FEATURES,
        "categorical_features": CATEGORICAL_FEATURES,
        "target_labels": TARGET_LABELS,
        "feature_specifications": FEATURE_SPECS,
        "pipeline_file": os.path.relpath(model_save_path, output_dir),
        "metrics_file": os.path.relpath(metrics_save_path, output_dir),
        "limitations": [
            "Trained on historical single-center dataset (Cleveland Clinic Foundation, 1988).",
            "Sample size of 302 unique patients; results must not be used as clinical diagnostic determinations.",
            "Not cleared by the FDA or regulatory bodies for direct medical diagnosis.",
        ],
    }

    metadata_save_path = os.path.join(artifacts_dir, "metadata.json")
    with open(metadata_save_path, "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2)

    print(f"[*] Training complete. Champion Model: {champion_name}")
    print(f"[*] Saved pipeline to: {model_save_path}")
    print(f"[*] Saved metrics to: {metrics_save_path}")
    print(f"[*] Saved metadata to: {metadata_save_path}")

    return {
        "champion_name": champion_name,
        "model_path": model_save_path,
        "metrics_path": metrics_save_path,
        "metadata_path": metadata_save_path,
        "champion_metrics": champion_metrics,
    }


if __name__ == "__main__":
    run_training_pipeline()
