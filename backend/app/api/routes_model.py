"""
Model metadata and evaluation metrics endpoints.
"""

import os
import json
from fastapi import APIRouter, HTTPException
from backend.app.config import settings
from backend.app.schemas.prediction import ModelInfoResponse, ModelMetricsResponse

router = APIRouter(prefix="/model", tags=["Model"])


@router.get("/info", response_model=ModelInfoResponse)
async def get_model_info():
    """
    Returns complete model metadata, architecture details,
    canonical schema definitions, dataset provenance, and clinical limitations.
    """
    if not os.path.exists(settings.METADATA_PATH):
        raise HTTPException(
            status_code=404,
            detail="Model metadata artifact not found. Please run training pipeline.",
        )

    try:
        with open(settings.METADATA_PATH, "r", encoding="utf-8") as f:
            metadata = json.load(f)
        return metadata
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to read model metadata: {str(e)}",
        )


@router.get("/metrics", response_model=ModelMetricsResponse)
async def get_model_metrics():
    """
    Returns empirical evaluation metrics from the held-out test split,
    cross-validation results, confusion matrix, ROC curve data, and model comparisons.
    """
    if not os.path.exists(settings.METRICS_PATH):
        raise HTTPException(
            status_code=404,
            detail="Model evaluation metrics artifact not found. Please run training pipeline.",
        )

    try:
        with open(settings.METRICS_PATH, "r", encoding="utf-8") as f:
            metrics = json.load(f)
        return metrics
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to read model metrics: {str(e)}",
        )
