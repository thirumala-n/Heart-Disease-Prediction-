"""
Unit tests and regression tests for Machine Learning pipelines,
feature ordering, and serialization.
"""

import os
import pytest
import joblib
import pandas as pd
from backend.ml.schema import CANONICAL_FEATURES, TARGET_LABELS
from backend.ml.predict import PredictionService
from backend.ml.train import build_preprocessor, define_candidate_models


@pytest.fixture
def valid_patient_payload():
    return {
        "age": 52,
        "sex": 1,
        "cp": 0,
        "trestbps": 125,
        "chol": 212,
        "fbs": 0,
        "restecg": 1,
        "thalach": 168,
        "exang": 0,
        "oldpeak": 1.0,
        "slope": 2,
        "ca": 2,
        "thal": 3,
    }


def test_pipeline_prediction_and_reload(valid_patient_payload):
    service = PredictionService()
    assert service.is_loaded

    result = service.predict(valid_patient_payload)
    assert result["prediction"] in [0, 1]
    assert result["label"] in list(TARGET_LABELS.values())
    assert 0.0 <= result["probability"] <= 1.0
    assert result["risk_level"] in ["Low", "Moderate", "Elevated", "High"]

    # Verify model reload produces identical prediction
    model_path = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "..", "backend", "models", "heart_pipeline.joblib")
    )
    reloaded_pipeline = joblib.load(model_path)
    input_df = pd.DataFrame([valid_patient_payload])[CANONICAL_FEATURES]
    direct_pred = int(reloaded_pipeline.predict(input_df)[0])
    direct_prob = float(reloaded_pipeline.predict_proba(input_df)[0][1])

    assert direct_pred == result["prediction"]
    assert round(direct_prob, 4) == round(result["probability"], 4)


def test_regression_original_p8_duplication_omitted_p9_bug():
    """
    REGRESSION TEST:
    The original Tkinter GUI contained a critical bug in line 267:
    `[p1, p2, p3, p4, p5, p6, p7, p8, p8, p10, p11, p12, p13]`
    where p8 (thalach, ~168) was duplicated into position 8 (replacing exang: 0 or 1),
    and p9 (exang) was completely omitted!

    This test asserts:
    1. A dictionary omitting 'exang' is strictly rejected.
    2. The canonical schema maps index 7 to 'thalach' and index 8 to 'exang'.
    3. Passing 'thalach' (>1) into 'exang' (allowed values {0, 1}) raises a validation error.
    """
    service = PredictionService()

    # 1. Schema order verification
    assert CANONICAL_FEATURES[7] == "thalach"
    assert CANONICAL_FEATURES[8] == "exang"
    assert CANONICAL_FEATURES[9] == "oldpeak"

    # 2. Omitting p9 (exang) raises ValueError
    buggy_missing_exang = {
        "age": 52,
        "sex": 1,
        "cp": 0,
        "trestbps": 125,
        "chol": 212,
        "fbs": 0,
        "restecg": 1,
        "thalach": 168,
        # 'exang' is missing
        "oldpeak": 1.0,
        "slope": 2,
        "ca": 2,
        "thal": 3,
    }
    with pytest.raises(ValueError, match="Missing required clinical features"):
        service.predict(buggy_missing_exang)

    # 3. Passing thalach (168) as exang raises categorical bounds validation error
    buggy_duplicated_thalach_as_exang = buggy_missing_exang.copy()
    buggy_duplicated_thalach_as_exang["exang"] = 168  # p8 entered in place of p9!
    with pytest.raises(ValueError, match="Invalid value 168 for category 'exang'"):
        service.predict(buggy_duplicated_thalach_as_exang)


def test_input_validation_out_of_bounds(valid_patient_payload):
    service = PredictionService()

    # Invalid age
    bad_age = valid_patient_payload.copy()
    bad_age["age"] = 150
    with pytest.raises(ValueError, match="outside acceptable bounds"):
        service.predict(bad_age)

    # Invalid blood pressure
    bad_bp = valid_patient_payload.copy()
    bad_bp["trestbps"] = 350
    with pytest.raises(ValueError, match="outside acceptable bounds"):
        service.predict(bad_bp)

    # Invalid categorical value
    bad_cp = valid_patient_payload.copy()
    bad_cp["cp"] = 99
    with pytest.raises(ValueError, match="Invalid value 99 for category 'cp'"):
        service.predict(bad_cp)


def test_candidate_models_definition():
    candidates = define_candidate_models()
    expected_models = [
        "Logistic Regression",
        "Support Vector Classifier",
        "K-Nearest Neighbors",
        "Decision Tree",
        "Random Forest",
        "Gradient Boosting",
    ]
    for m in expected_models:
        assert m in candidates
        assert hasattr(candidates[m], "fit")
        assert hasattr(candidates[m], "predict")
