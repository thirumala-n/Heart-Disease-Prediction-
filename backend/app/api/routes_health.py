"""
Health and readiness verification route.
"""

import datetime
from fastapi import APIRouter
from backend.app.schemas.prediction import HealthResponse
from backend.ml.predict import PredictionService

router = APIRouter(tags=["Health"])


@router.get("/health", response_model=HealthResponse)
async def check_health():
    """
    Returns API health status, loaded model algorithm, and version.
    """
    service = PredictionService()
    metadata = service.metadata or {}
    return HealthResponse(
        status="healthy",
        model_loaded=service.is_loaded,
        model_algorithm=metadata.get("champion_algorithm", "Support Vector Classifier"),
        model_version=metadata.get("model_version", "2.0.0"),
        timestamp=datetime.datetime.now(datetime.timezone.utc).isoformat(),
    )
