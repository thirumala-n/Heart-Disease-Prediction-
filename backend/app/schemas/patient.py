"""
Pydantic schemas for patient clinical input features.
Enforces strict boundaries, valid categorical encodings, and full metadata documentation.
"""

from pydantic import BaseModel, Field, field_validator


class PatientInputSchema(BaseModel):
    """
    Represents the 13 canonical clinical attributes for heart disease risk prediction.
    """
    age: int = Field(
        ...,
        ge=18,
        le=100,
        description="Patient age in years (dataset observed: 29-77)",
        examples=[54],
    )
    sex: int = Field(
        ...,
        ge=0,
        le=1,
        description="Biological sex (0 = Female, 1 = Male)",
        examples=[1],
    )
    cp: int = Field(
        ...,
        ge=0,
        le=3,
        description="Chest pain type (0 = Typical Angina, 1 = Atypical Angina, 2 = Non-Anginal, 3 = Asymptomatic)",
        examples=[0],
    )
    trestbps: int = Field(
        ...,
        ge=80,
        le=240,
        description="Resting blood pressure upon hospital admission in mm Hg (dataset observed: 94-200)",
        examples=[130],
    )
    chol: int = Field(
        ...,
        ge=100,
        le=600,
        description="Serum total cholesterol in mg/dl (dataset observed: 126-564)",
        examples=[245],
    )
    fbs: int = Field(
        ...,
        ge=0,
        le=1,
        description="Fasting blood sugar > 120 mg/dl (0 = False / Normal, 1 = True / Elevated)",
        examples=[0],
    )
    restecg: int = Field(
        ...,
        ge=0,
        le=2,
        description="Resting ECG results (0 = Normal, 1 = ST-T Wave Abnormality, 2 = Left Ventricular Hypertrophy)",
        examples=[1],
    )
    thalach: int = Field(
        ...,
        ge=60,
        le=230,
        description="Maximum heart rate achieved during exercise stress test (dataset observed: 71-202)",
        examples=[150],
    )
    exang: int = Field(
        ...,
        ge=0,
        le=1,
        description="Exercise-induced angina (0 = No, 1 = Yes)",
        examples=[0],
    )
    oldpeak: float = Field(
        ...,
        ge=0.0,
        le=8.0,
        description="ST depression induced by exercise relative to rest in mm (dataset observed: 0.0-6.2)",
        examples=[1.2],
    )
    slope: int = Field(
        ...,
        ge=0,
        le=2,
        description="Slope of peak exercise ST segment (0 = Upsloping, 1 = Flat, 2 = Downsloping)",
        examples=[1],
    )
    ca: int = Field(
        ...,
        ge=0,
        le=4,
        description="Number of major coronary vessels (0-3) colored by fluoroscopy (4 = encoded unstated category)",
        examples=[0],
    )
    thal: int = Field(
        ...,
        ge=0,
        le=3,
        description="Thallium stress scintigraphy (0 = Unspecified, 1 = Normal, 2 = Fixed defect, 3 = Reversible defect)",
        examples=[2],
    )

    model_config = {
        "json_schema_extra": {
            "example": {
                "age": 54,
                "sex": 1,
                "cp": 0,
                "trestbps": 130,
                "chol": 245,
                "fbs": 0,
                "restecg": 1,
                "thalach": 150,
                "exang": 0,
                "oldpeak": 1.2,
                "slope": 1,
                "ca": 0,
                "thal": 2,
            }
        }
    }
