"""
Application configuration for the HeartWise AI backend.
"""

import os
from typing import List


class Settings:
    PROJECT_NAME: str = "HeartWise AI"
    VERSION: str = "2.0.0"
    API_V1_STR: str = "/api"

    # CORS origins
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ]

    # Paths
    BASE_DIR: str = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    MODEL_PATH: str = os.path.join(BASE_DIR, "models", "heart_pipeline.joblib")
    METRICS_PATH: str = os.path.join(BASE_DIR, "artifacts", "metrics.json")
    METADATA_PATH: str = os.path.join(BASE_DIR, "artifacts", "metadata.json")
    DATA_PATH: str = os.path.abspath(os.path.join(BASE_DIR, "..", "data", "heart.csv"))


settings = Settings()
