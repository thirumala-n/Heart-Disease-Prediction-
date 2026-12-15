"""
Inference and session history API endpoints.
"""

import uuid
from typing import List
from fastapi import APIRouter, HTTPException, status
from backend.app.schemas.patient import PatientInputSchema
from backend.app.schemas.prediction import PredictionResponse, PredictionHistoryItem
from backend.ml.predict import PredictionService

router = APIRouter(tags=["Prediction"])

# In-memory session history for local academic evaluation (avoids unnecessary persistent PHI storage)
_SESSION_HISTORY: List[dict] = []
MAX_HISTORY_ENTRIES = 50


@router.post(
    "/predict",
    response_model=PredictionResponse,
    status_code=status.HTTP_200_OK,
    summary="Predict heart disease risk",
)
async def predict_heart_disease(patient_data: PatientInputSchema):
    """
    Submits 13 validated clinical features to the trained machine learning pipeline.
    Returns predicted classification, estimated positive-class probability,
    risk stratification, and educational explanation.
    """
    service = PredictionService()
    if not service.is_loaded:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Prediction model is not initialized. Please ensure training artifacts exist.",
        )

    try:
        raw_dict = patient_data.model_dump()
        result = service.predict(raw_dict)
        pred_id = str(uuid.uuid4())[:8]
        result["id"] = pred_id

        # Record in local session history (capped at MAX_HISTORY_ENTRIES)
        history_entry = {
            "id": pred_id,
            "prediction": result["prediction"],
            "label": result["label"],
            "probability": result["probability"],
            "probability_percentage": result["probability_percentage"],
            "risk_level": result["risk_level"],
            "timestamp": result["timestamp"],
            "input_features": result["input_features"],
        }
        _SESSION_HISTORY.insert(0, history_entry)
        if len(_SESSION_HISTORY) > MAX_HISTORY_ENTRIES:
            _SESSION_HISTORY.pop()

        return result
    except ValueError as ve:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Validation error: {str(ve)}",
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Prediction failed: {str(e)}",
        )


@router.get("/history", response_model=List[PredictionHistoryItem], summary="Get session prediction history")
async def get_prediction_history():
    """
    Returns transient in-memory prediction history from the active session.
    """
    return _SESSION_HISTORY


@router.delete("/history", summary="Clear session prediction history")
async def clear_prediction_history():
    """
    Clears all recorded predictions from the active session memory.
    """
    global _SESSION_HISTORY
    count = len(_SESSION_HISTORY)
    _SESSION_HISTORY.clear()
    return {"message": f"Cleared {count} prediction records from session memory."}
