"""
Pydantic schemas for API responses, including predictions, risk assessments,
health status, and evaluation metrics.
"""

from typing import Dict, Any, List, Optional
from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    model_algorithm: Optional[str] = None
    model_version: Optional[str] = None
    timestamp: str


class PredictionResponse(BaseModel):
    id: Optional[str] = None
    prediction: int = Field(..., description="0 for No Heart Disease, 1 for Heart Disease Risk")
    label: str = Field(..., description="Human-readable outcome classification")
    probability: Optional[float] = Field(None, description="Model-estimated probability of the positive class (0.0 - 1.0)")
    probability_percentage: Optional[float] = Field(None, description="Probability formatted as a percentage (0 - 100%)")
    risk_level: str = Field(..., description="Stratified risk: Low, Moderate, Elevated, or High")
    explanation: str = Field(..., description="Plain-language clinical context explanation")
    model_algorithm: str = Field(..., description="Underlying machine-learning algorithm name")
    model_version: str = Field(..., description="Version of the active model artifact")
    timestamp: str = Field(..., description="UTC ISO timestamp of the prediction")
    input_features: Dict[str, Any] = Field(..., description="Echo of validated input features")
    disclaimer: str = Field(..., description="Medical education disclaimer")


class ModelInfoResponse(BaseModel):
    model_name: str
    champion_algorithm: str
    model_version: str
    training_timestamp_utc: str
    canonical_features: List[str]
    continuous_features: List[str]
    categorical_features: List[str]
    target_labels: Dict[str, str]
    dataset_metadata: Dict[str, Any]
    feature_specifications: Dict[str, Any]
    limitations: List[str]


class ModelComparisonItem(BaseModel):
    model_name: str
    cv_accuracy_mean: float
    cv_accuracy_std: float
    cv_f1_mean: float
    cv_f1_std: float
    cv_roc_auc_mean: float
    cv_roc_auc_std: float
    test_accuracy: float
    test_precision: float
    test_recall: float
    test_specificity: float
    test_f1: float
    test_roc_auc: Optional[float] = None


class RocPoint(BaseModel):
    fpr: float
    tpr: float
    threshold: Optional[float] = None


class RocCurveData(BaseModel):
    auc: Optional[float] = None
    points: List[RocPoint]


class ConfusionMatrixData(BaseModel):
    true_negatives: int
    false_positives: int
    false_negatives: int
    true_positives: int
    matrix: List[List[int]]
    labels: List[str]


class ModelMetricsResponse(BaseModel):
    model_name: str
    sample_size: Dict[str, Any]
    test_metrics: Dict[str, Any]
    cv_validation_metrics: Dict[str, Any]
    confusion_matrix: ConfusionMatrixData
    classification_report: Dict[str, Any]
    roc_curve: RocCurveData
    model_comparisons: List[ModelComparisonItem]


class PredictionHistoryItem(BaseModel):
    id: str
    prediction: int
    label: str
    probability: Optional[float]
    probability_percentage: Optional[float]
    risk_level: str
    timestamp: str
    input_features: Dict[str, Any]
