"""
FastAPI entry point for the HeartWise AI backend.
Provides RESTful endpoints for health checks, model metadata, metrics, and inference.
"""

import sys
import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

# Ensure project root is in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

from backend.app.config import settings
from backend.app.api import routes_health, routes_model, routes_predict
from backend.ml.predict import PredictionService


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Lifespan event handler: safely pre-loads the trained ML pipeline on server startup.
    Avoids expensive file I/O on individual prediction requests.
    """
    print("[*] Initializing HeartWise AI prediction service...")
    try:
        service = PredictionService()
        if service.is_loaded:
            print("[+] ML pipeline successfully loaded into memory.")
        else:
            print("[!] Warning: Model pipeline file not found. Inference endpoints may be unavailable.")
    except Exception as e:
        print(f"[!] Warning: Could not pre-load model pipeline: {e}")
    yield
    print("[*] Shutting down HeartWise AI API service.")


app = FastAPI(
    title="HeartWise AI - Clinical Heart Disease Prediction API",
    description=(
        "Production-grade clinical analytics API for heart disease risk prediction. "
        "Built with FastAPI, scikit-learn, and reproducible machine-learning pipelines."
    ),
    version=settings.VERSION,
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global Exception Handlers for secure responses without stack trace leaks
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": "InternalServerError",
            "message": "An unexpected server error occurred during request processing.",
            "detail": str(exc) if "test" in sys.argv[0].lower() else "Contact administrator if issue persists.",
        },
    )


# Mount API routers under /api
app.include_router(routes_health.router, prefix="/api")
app.include_router(routes_model.router, prefix="/api")
app.include_router(routes_predict.router, prefix="/api")


@app.get("/", tags=["Root"])
async def root():
    return {
        "project": "HeartWise AI",
        "description": "Heart Disease Prediction System API",
        "version": settings.VERSION,
        "docs_url": "/docs",
        "health_url": "/api/health",
        "model_info_url": "/api/model/info",
        "model_metrics_url": "/api/model/metrics",
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host="127.0.0.1", port=8000, reload=True)
