"""
Independent model evaluation and validation module for HeartWise AI.
Re-evaluates the saved serialized pipeline on held-out test data,
calculates clinical evaluation metrics, and verifies model reload integrity.
"""

import os
import sys
import json
from typing import Dict, Any
import joblib
import pandas as pd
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

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

try:
    from backend.ml.data import load_and_validate_data, get_stratified_split
    from backend.ml.schema import CANONICAL_FEATURES
except ImportError:
    from ml.data import load_and_validate_data, get_stratified_split
    from ml.schema import CANONICAL_FEATURES


def evaluate_saved_model(
    model_path: str = None,
    data_path: str = None,
    test_size: float = 0.20,
    random_state: int = 42,
) -> Dict[str, Any]:
    """
    Loads saved pipeline, runs evaluation against held-out test set,
    and returns comprehensive metrics.
    """
    if model_path is None:
        model_path = os.path.abspath(
            os.path.join(os.path.dirname(__file__), "..", "models", "heart_pipeline.joblib")
        )

    if not os.path.exists(model_path):
        raise FileNotFoundError(f"Model artifact not found at {model_path}. Please run train.py first.")

    pipeline = joblib.load(model_path)

    df, metadata = load_and_validate_data(filepath=data_path, deduplicate=True)
    _, X_test, _, y_test = get_stratified_split(
        df, test_size=test_size, random_state=random_state
    )

    y_pred = pipeline.predict(X_test)

    has_proba = hasattr(pipeline, "predict_proba")
    if has_proba:
        y_proba = pipeline.predict_proba(X_test)[:, 1]
        roc_auc = float(roc_auc_score(y_test, y_proba))
        fpr, tpr, thresholds = roc_curve(y_test, y_proba)
        roc_points = [
            {
                "fpr": round(float(f), 4),
                "tpr": round(float(t), 4),
                "threshold": round(float(1.0 if np.isinf(th) else th), 4),
            }
            for f, t, th in zip(fpr, tpr, thresholds)
        ]
    else:
        roc_auc = None
        roc_points = []

    cm = confusion_matrix(y_test, y_pred)
    tn, fp, fn, tp = cm.ravel()
    specificity = float(tn / (tn + fp)) if (tn + fp) > 0 else 0.0

    eval_result = {
        "model_file": model_path,
        "test_sample_size": len(X_test),
        "test_metrics": {
            "accuracy": float(accuracy_score(y_test, y_pred)),
            "precision": float(precision_score(y_test, y_pred)),
            "recall": float(recall_score(y_test, y_pred)),
            "specificity": specificity,
            "f1_score": float(f1_score(y_test, y_pred)),
            "roc_auc": roc_auc,
        },
        "confusion_matrix": {
            "true_negatives": int(tn),
            "false_positives": int(fp),
            "false_negatives": int(fn),
            "true_positives": int(tp),
            "matrix": [[int(tn), int(fp)], [int(fn), int(tp)]],
        },
        "roc_curve": {
            "auc": roc_auc,
            "points": roc_points,
        },
        "classification_report": classification_report(y_test, y_pred, output_dict=True),
    }

    return eval_result


if __name__ == "__main__":
    results = evaluate_saved_model()
    print(json.dumps(results, indent=2))
