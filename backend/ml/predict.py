"""
Inference and prediction service for HeartWise AI.
Validates input schemas, enforces canonical feature ordering, handles model loading,
and formats clinical predictions with probability estimates and risk stratification.
"""

import os
import sys
import datetime
from typing import Dict, Any, List, Optional
import joblib
import pandas as pd

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

try:
    from backend.ml.schema import (
        CANONICAL_FEATURES,
        FEATURE_SPECS,
        TARGET_LABELS,
    )
except ImportError:
    from ml.schema import (
        CANONICAL_FEATURES,
        FEATURE_SPECS,
        TARGET_LABELS,
    )


class PredictionService:
    """Singleton service for loading model pipelines and executing inference."""

    _instance: Optional["PredictionService"] = None
    _pipeline = None
    _metadata: Optional[Dict[str, Any]] = None

    def __new__(cls, *args, **kwargs):
        if cls._instance is None:
            cls._instance = super(PredictionService, cls).__new__(cls)
        return cls._instance

    def __init__(self, model_path: Optional[str] = None):
        if self._pipeline is None:
            self.load_model(model_path)

    def load_model(self, model_path: Optional[str] = None) -> None:
        """Loads serialized pipeline and model metadata."""
        if model_path is None:
            model_path = os.path.abspath(
                os.path.join(os.path.dirname(__file__), "..", "models", "heart_pipeline.joblib")
            )

        if not os.path.exists(model_path):
            raise FileNotFoundError(
                f"Trained model artifact not found at {model_path}. Please execute train.py first."
            )

        self._pipeline = joblib.load(model_path)

        metadata_path = os.path.abspath(
            os.path.join(os.path.dirname(__file__), "..", "artifacts", "metadata.json")
        )
        if os.path.exists(metadata_path):
            import json
            try:
                with open(metadata_path, "r", encoding="utf-8") as f:
                    self._metadata = json.load(f)
            except Exception:
                self._metadata = None
        else:
            self._metadata = None

    @property
    def is_loaded(self) -> bool:
        return self._pipeline is not None

    @property
    def metadata(self) -> Optional[Dict[str, Any]]:
        return self._metadata

    def validate_input(self, input_data: Dict[str, Any]) -> pd.DataFrame:
        """
        Strictly validates that all 13 canonical features are provided,
        within valid ranges, and converts them into an ordered DataFrame.
        """
        missing = [f for f in CANONICAL_FEATURES if f not in input_data]
        if missing:
            raise ValueError(f"Missing required clinical features: {missing}")

        ordered_values = {}
        for feature in CANONICAL_FEATURES:
            val = input_data[feature]
            spec = FEATURE_SPECS.get(feature, {})

            if spec.get("type") == "categorical":
                try:
                    int_val = int(val)
                except (ValueError, TypeError):
                    raise ValueError(f"Feature '{feature}' must be an integer category code.")
                valid_options = spec.get("options", {})
                if valid_options and int_val not in valid_options:
                    valid_keys = list(valid_options.keys())
                    raise ValueError(
                        f"Invalid value {int_val} for category '{feature}'. Allowed values: {valid_keys}"
                    )
                ordered_values[feature] = int_val

            elif spec.get("type") == "int":
                try:
                    int_val = int(val)
                except (ValueError, TypeError):
                    raise ValueError(f"Feature '{feature}' must be an integer.")
                min_val = spec.get("min", float("-inf"))
                max_val = spec.get("max", float("inf"))
                if not (min_val <= int_val <= max_val):
                    raise ValueError(
                        f"Feature '{feature}' value {int_val} outside acceptable bounds [{min_val}, {max_val}]."
                    )
                ordered_values[feature] = int_val

            elif spec.get("type") == "float":
                try:
                    flt_val = float(val)
                except (ValueError, TypeError):
                    raise ValueError(f"Feature '{feature}' must be a numeric float.")
                min_val = spec.get("min", float("-inf"))
                max_val = spec.get("max", float("inf"))
                if not (min_val <= flt_val <= max_val):
                    raise ValueError(
                        f"Feature '{feature}' value {flt_val} outside acceptable bounds [{min_val}, {max_val}]."
                    )
                ordered_values[feature] = flt_val

        # Create 1-row DataFrame preserving exact CANONICAL_FEATURES order
        return pd.DataFrame([ordered_values], columns=CANONICAL_FEATURES)

    def predict(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Executes pipeline inference on input data and formats clinical result.
        """
        if not self.is_loaded:
            raise RuntimeError("Prediction model is not initialized.")

        input_df = self.validate_input(input_data)
        raw_pred = int(self._pipeline.predict(input_df)[0])

        probability = None
        if hasattr(self._pipeline, "predict_proba"):
            probs = self._pipeline.predict_proba(input_df)[0]
            probability = float(probs[1])

        # Stratify risk level
        if probability is not None:
            if probability < 0.30:
                risk_level = "Low"
            elif probability < 0.50:
                risk_level = "Moderate"
            elif probability < 0.70:
                risk_level = "Elevated"
            else:
                risk_level = "High"
        else:
            risk_level = "Elevated" if raw_pred == 1 else "Low"

        label = TARGET_LABELS.get(raw_pred, "Unknown")
        timestamp = datetime.datetime.now(datetime.timezone.utc).isoformat()
        version = self._metadata.get("model_version", "2.0.0") if self._metadata else "2.0.0"
        champion_name = self._metadata.get("champion_algorithm", "Trained Classifier") if self._metadata else "Classifier"

        explanation = (
            "The statistical model indicates a high probability of coronary artery disease (>50% diameter narrowing) "
            "based on the submitted clinical and diagnostic indicators. Further diagnostic testing is recommended."
            if raw_pred == 1
            else "The statistical model indicates a low probability of significant coronary artery stenosis "
            "based on the submitted clinical indicators."
        )

        return {
            "prediction": raw_pred,
            "label": label,
            "probability": round(probability, 4) if probability is not None else None,
            "probability_percentage": round(probability * 100, 1) if probability is not None else None,
            "risk_level": risk_level,
            "explanation": explanation,
            "model_algorithm": champion_name,
            "model_version": version,
            "timestamp": timestamp,
            "input_features": {f: input_df.iloc[0][f] for f in CANONICAL_FEATURES},
            "disclaimer": (
                "Educational research model only. This tool does not provide medical diagnoses, "
                "replace clinical judgment, or establish patient care plans."
            ),
        }
