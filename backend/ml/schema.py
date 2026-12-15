"""
Canonical feature schema and metadata definitions for the HeartWise AI prediction system.
This file is the single source of truth for feature order, types, acceptable ranges,
and human-readable category labels across training, inference, and API validation.
"""

from typing import Dict, List, Any

# CANONICAL FEATURE ORDER (Exactly 13 features)
CANONICAL_FEATURES: List[str] = [
    "age",
    "sex",
    "cp",
    "trestbps",
    "chol",
    "fbs",
    "restecg",
    "thalach",
    "exang",
    "oldpeak",
    "slope",
    "ca",
    "thal",
]

# Continuous numerical features that benefit from scaling
CONTINUOUS_FEATURES: List[str] = [
    "age",
    "trestbps",
    "chol",
    "thalach",
    "oldpeak",
]

# Categorical and discrete features
CATEGORICAL_FEATURES: List[str] = [
    "sex",
    "cp",
    "fbs",
    "restecg",
    "exang",
    "slope",
    "ca",
    "thal",
]

# TARGET DEFINITION
TARGET_COLUMN: str = "target"
TARGET_LABELS: Dict[int, str] = {
    0: "No Heart Disease Detected",
    1: "Heart Disease Risk Detected",
}

# FEATURE SPECIFICATIONS & VALIDATION BOUNDS
FEATURE_SPECS: Dict[str, Dict[str, Any]] = {
    "age": {
        "name": "Age",
        "description": "Patient age in years",
        "type": "int",
        "min": 18,
        "max": 100,
        "dataset_min": 29,
        "dataset_max": 77,
        "unit": "years",
        "default": 55,
    },
    "sex": {
        "name": "Biological Sex",
        "description": "Biological sex at birth",
        "type": "categorical",
        "options": {
            0: "Female",
            1: "Male",
        },
        "default": 1,
    },
    "cp": {
        "name": "Chest Pain Type",
        "description": "Subjective nature of chest discomfort reported by patient",
        "type": "categorical",
        "options": {
            0: "Typical Angina (chest pressure provoked by exertion)",
            1: "Atypical Angina (atypical presentation or location)",
            2: "Non-Anginal Pain (musculoskeletal or pleuritic symptoms)",
            3: "Asymptomatic (silent ischemia or absence of pain)",
        },
        "default": 0,
    },
    "trestbps": {
        "name": "Resting Blood Pressure",
        "description": "Resting arterial systolic blood pressure upon admission",
        "type": "int",
        "min": 80,
        "max": 240,
        "dataset_min": 94,
        "dataset_max": 200,
        "unit": "mm Hg",
        "default": 130,
    },
    "chol": {
        "name": "Serum Cholesterol",
        "description": "Fasting serum total cholesterol concentration",
        "type": "int",
        "min": 100,
        "max": 600,
        "dataset_min": 126,
        "dataset_max": 564,
        "unit": "mg/dl",
        "default": 240,
    },
    "fbs": {
        "name": "Fasting Blood Sugar",
        "description": "Fasting blood glucose concentration relative to clinical threshold (> 120 mg/dl)",
        "type": "categorical",
        "options": {
            0: "Normal (<= 120 mg/dl / 6.7 mmol/L)",
            1: "Elevated (> 120 mg/dl / 6.7 mmol/L)",
        },
        "default": 0,
    },
    "restecg": {
        "name": "Resting Electrocardiogram",
        "description": "Standard 12-lead resting electrocardiographic diagnosis",
        "type": "categorical",
        "options": {
            0: "Normal (no pathological ST-T wave abnormalities)",
            1: "ST-T Wave Abnormality (T-wave inversions or ST depression > 0.05 mV)",
            2: "Left Ventricular Hypertrophy (by Estes criteria)",
        },
        "default": 1,
    },
    "thalach": {
        "name": "Maximum Heart Rate Achieved",
        "description": "Peak heart rate recorded during exercise treadmill test",
        "type": "int",
        "min": 60,
        "max": 230,
        "dataset_min": 71,
        "dataset_max": 202,
        "unit": "bpm",
        "default": 150,
    },
    "exang": {
        "name": "Exercise-Induced Angina",
        "description": "Development of ischemic angina symptoms during stress test",
        "type": "categorical",
        "options": {
            0: "No (no exertional angina observed)",
            1: "Yes (angina elicited during stress test)",
        },
        "default": 0,
    },
    "oldpeak": {
        "name": "ST Depression (Oldpeak)",
        "description": "ST depression induced by exercise relative to resting baseline",
        "type": "float",
        "min": 0.0,
        "max": 8.0,
        "dataset_min": 0.0,
        "dataset_max": 6.2,
        "unit": "mm",
        "default": 1.0,
    },
    "slope": {
        "name": "Slope of Peak Exercise ST",
        "description": "Morphological orientation of the peak exercise ST-segment",
        "type": "categorical",
        "options": {
            0: "Upsloping (frequently benign or rapid recovery)",
            1: "Flat (horizontal ST depression; often ischemic)",
            2: "Downsloping (strongly associated with severe CAD)",
        },
        "default": 1,
    },
    "ca": {
        "name": "Major Vessels Colored by Fluoroscopy",
        "description": "Number of major coronary arteries (0-3) visualized via fluoroscopy",
        "type": "categorical",
        "options": {
            0: "0 vessels visualized",
            1: "1 vessel visualized",
            2: "2 vessels visualized",
            3: "3 vessels visualized",
            4: "4 (unspecified / missing code in 4 records)",
        },
        "default": 0,
    },
    "thal": {
        "name": "Thallium Stress Scintigraphy",
        "description": "Thallium-201 nuclear myocardial perfusion imaging result",
        "type": "categorical",
        "options": {
            0: "0 (unspecified / baseline null code in 2 records)",
            1: "Normal perfusion",
            2: "Fixed defect (non-reversible, prior infarction)",
            3: "Reversible defect (inducible ischemia under stress)",
        },
        "default": 2,
    },
}
