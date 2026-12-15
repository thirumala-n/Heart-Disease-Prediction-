"""
Integration tests for FastAPI endpoints.
"""

import pytest
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)


@pytest.fixture
def sample_payload():
    return {
        "age": 58,
        "sex": 0,
        "cp": 1,
        "trestbps": 120,
        "chol": 220,
        "fbs": 0,
        "restecg": 0,
        "thalach": 160,
        "exang": 0,
        "oldpeak": 0.5,
        "slope": 2,
        "ca": 0,
        "thal": 2,
    }


def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["project"] == "HeartWise AI"
    assert "version" in data


def test_health_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["model_loaded"] is True
    assert "model_algorithm" in data
    assert "model_version" in data


def test_model_info_endpoint():
    response = client.get("/api/model/info")
    assert response.status_code == 200
    data = response.json()
    assert "champion_algorithm" in data
    assert len(data["canonical_features"]) == 13
    assert "dataset_metadata" in data


def test_model_metrics_endpoint():
    response = client.get("/api/model/metrics")
    assert response.status_code == 200
    data = response.json()
    assert "test_metrics" in data
    assert "accuracy" in data["test_metrics"]
    assert "confusion_matrix" in data
    assert "roc_curve" in data
    assert "model_comparisons" in data
    assert len(data["model_comparisons"]) >= 5


def test_valid_prediction(sample_payload):
    response = client.post("/api/predict", json=sample_payload)
    assert response.status_code == 200
    data = response.json()
    assert data["prediction"] in [0, 1]
    assert data["label"] in ["No Heart Disease Detected", "Heart Disease Risk Detected"]
    assert 0.0 <= data["probability"] <= 1.0
    assert data["risk_level"] in ["Low", "Moderate", "Elevated", "High"]
    assert "id" in data
    assert "disclaimer" in data


def test_prediction_missing_feature(sample_payload):
    incomplete = sample_payload.copy()
    del incomplete["chol"]
    response = client.post("/api/predict", json=incomplete)
    assert response.status_code == 422


def test_prediction_out_of_bounds_feature(sample_payload):
    invalid = sample_payload.copy()
    invalid["trestbps"] = 500  # Impossible blood pressure
    response = client.post("/api/predict", json=invalid)
    assert response.status_code == 422


def test_prediction_invalid_category(sample_payload):
    invalid = sample_payload.copy()
    invalid["sex"] = 5  # Only 0 or 1 allowed
    response = client.post("/api/predict", json=invalid)
    assert response.status_code == 422


def test_session_history_flow(sample_payload):
    # Clear history first
    client.delete("/api/history")

    # Verify empty
    res = client.get("/api/history")
    assert res.status_code == 200
    assert len(res.json()) == 0

    # Submit 2 predictions
    client.post("/api/predict", json=sample_payload)
    p2 = sample_payload.copy()
    p2["age"] = 65
    client.post("/api/predict", json=p2)

    # Check history
    res = client.get("/api/history")
    assert res.status_code == 200
    history = res.json()
    assert len(history) == 2
    assert history[0]["input_features"]["age"] == 65

    # Clear history
    del_res = client.delete("/api/history")
    assert del_res.status_code == 200
    assert "Cleared 2" in del_res.json()["message"]

    # Verify empty again
    res = client.get("/api/history")
    assert len(res.json()) == 0
