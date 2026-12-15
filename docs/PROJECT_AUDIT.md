# Project Audit: AI-Based Heart Disease Prediction System

## 1. Executive Summary

This comprehensive audit examines the existing codebase titled **"AI-Based Heart Disease Prediction and Detection"**. The original project comprises a Colab notebook (`Heart_DIsease_Prediction_Using_Machine_Learning.ipynb`), a duplicated notebook (`Untitled.ipynb`), a monolithic Python script (`heart_disease_prediction_using_machine_learning.py`), a raw 1,025-row CSV dataset (`heart.csv`), an unversioned joblib serialized model (`model_joblib_heart`), and a bare `requirements.txt`.

Our analysis identified critical machine learning bugs, data leakage, evaluation flaws, an input feature alignment defect, security concerns, and inadequate architectural modularity. This document establishes the audit baseline and specifies the blueprint for a production-grade, reproducible academic clinical analytics application named **HeartWise AI**.

---

## 2. Existing Architecture & Inventory

### 2.1 File Inventory

| Path | Purpose / Description | Status | Decision |
|---|---|---|---|
| `heart.csv` | Primary dataset (1,025 rows, 14 columns) | Contains 723 duplicates of 302 unique records | Preserve in `data/heart.csv` (original untouched) |
| `heart_disease_prediction_using_machine_learning.py` | Monolithic training script + Tkinter desktop GUI | Severe bugs in data handling, evaluation, and GUI feature array | Preserve for historical reference; replace with modular backend & modern web UI |
| `Heart_DIsease_Prediction_Using_Machine_Learning.ipynb` | Google Colab exploration notebook | Duplication of script logic with Colab artifacts | Preserve in `notebooks/` |
| `Untitled.ipynb` | Redundant notebook copy | Exact duplicate of Colab notebook | Safe to archive/remove or keep in legacy docs |
| `model_joblib_heart` | Serialized scikit-learn `RandomForestClassifier` | Raw model without preprocessing pipeline; trained on all data without validation metadata | Deprecate; replace with versioned, pipelined artifact |
| `requirements.txt` | Dependency manifest | Contains only 6 unpinned packages; missing FastAPI, Pydantic, etc. | Overhaul with production versions |
| `Readme.md` | Original project documentation | Inaccurate claims (claims Deep Learning Neural Networks despite using basic classical ML; broken image links) | Replace with comprehensive professional documentation |
| `LICENSE` | MIT License (Chaganti Reddy) | Standard MIT license | Preserve |

---

## 3. Dataset Structure & Provenance Analysis

### 3.1 Provenance
The dataset `heart.csv` derives from the classic **UCI Machine Learning Repository Heart Disease Dataset (Cleveland Clinic Foundation)** originally collected by Dr. Robert Detrano et al. 
While the clinical Cleveland dataset originally comprised 303 patient records, this 1,025-row variant is a frequently circulated Kaggle oversampled dataset created by randomly repeating patient observations.

### 3.2 Integrity & Schema Verification
- **Total Records:** 1,025
- **Features:** 13 clinical attributes + 1 binary target (`target`)
- **Missing / Null Values:** 0 missing values
- **Exact Duplicate Rows:** 723 rows (70.5% of total dataset)
- **Unique Records:** 302 rows
- **Target Conflict Check:** 0 conflicting labels among duplicate feature subsets (all identical feature vectors have identical targets).
- **Target Distribution:**
  - Raw (1,025 rows): `1` (Disease): 526 (51.3%), `0` (No Disease): 499 (48.7%)
  - Deduplicated (302 rows): `1` (Disease): 164 (54.3%), `0` (No Disease): 138 (45.7%)

### 3.3 The 13 Canonical Features

| # | Feature Name | Description | Type | Dataset Range / Values |
|---|---|---|---|---|
| 1 | `age` | Patient age in years | Integer | 29 to 77 |
| 2 | `sex` | Biological sex | Binary | 0 = Female, 1 = Male |
| 3 | `cp` | Chest pain type | Categorical | 0 = Typical Angina, 1 = Atypical Angina, 2 = Non-anginal Pain, 3 = Asymptomatic |
| 4 | `trestbps` | Resting blood pressure (mm Hg) | Integer | 94 to 200 |
| 5 | `chol` | Serum cholesterol (mg/dl) | Integer | 126 to 564 |
| 6 | `fbs` | Fasting blood sugar > 120 mg/dl | Binary | 0 = False, 1 = True |
| 7 | `restecg` | Resting electrocardiographic results | Categorical | 0 = Normal, 1 = ST-T wave abnormality, 2 = Left ventricular hypertrophy |
| 8 | `thalach` | Maximum heart rate achieved | Integer | 71 to 202 |
| 9 | `exang` | Exercise-induced angina | Binary | 0 = No, 1 = Yes |
| 10 | `oldpeak` | ST depression induced by exercise | Float | 0.0 to 6.2 |
| 11 | `slope` | Slope of peak exercise ST segment | Categorical | 0 = Upsloping, 1 = Flat, 2 = Downsloping |
| 12 | `ca` | Major vessels (0-3) colored by fluoroscopy | Categorical/Discrete | 0, 1, 2, 3 (and 4 = recognized code in 4 records) |
| 13 | `thal` | Thalassemia status | Categorical | 0 = Unspecified/missing code, 1 = Normal, 2 = Fixed defect, 3 = Reversible defect |

---

## 4. Machine Learning Pipeline Bugs & Methodological Failures

### 4.1 Bug 1: The Critical Feature-Order / Feature-Omission Defect
In the original Tkinter GUI (`heart_disease_prediction_using_machine_learning.py`, lines 266-267):
```python
# ORIGINAL BUGGY CODE:
result = model.predict([[p1, p2, p3, p4, p5, p6, p7, p8, p8, p10, p11, p12, p13]])
```
**Consequences:**
- `p8` (`thalach`, max heart rate, e.g. 150) was passed twice.
- The 9th feature in the array received `p8` instead of `p9` (`exang`, exercise angina, binary 0/1).
- `p9` was omitted entirely.
- As a consequence, all downstream decision tree thresholds evaluated heart rate values against exercise angina split criteria, invalidating all predictions made through the GUI.

### 4.2 Bug 2: Data Leakage in Preprocessing
In lines 84-85:
```python
st = StandardScaler()
data[cont_val] = st.fit_transform(data[cont_val])
# train_test_split was called AFTER global fit_transform:
X_train, X_test, Y_train, Y_test = train_test_split(X, Y, test_size=0.2, random_state=40)
```
Fitting the scaler globally across both training and test data leaks the test distribution (mean and variance) into the training process.

### 4.3 Bug 3: Training Random Forest on the Test Set (`X_test, Y_test`)
In line 178:
```python
rf = RandomForestClassifier()
rf.fit(X_test, Y_test)
y_pred5 = rf.predict(X_test)
accuracy_score(Y_test, y_pred5)
```
The model was fitted directly on `X_test, Y_test` and then immediately evaluated on `X_test`. This yielded artificially inflated accuracy (~100%), which was subsequently cited in line 206 as proof that "Random Forest model gives a good accuracy so it is best model".

### 4.4 Bug 4: Incompatible Split Comparison
In lines 95 and 162:
- First split: `train_test_split(..., test_size=0.2, random_state=40)` with one-hot encoded variables for LR, SVM, KNN.
- Second split: `train_test_split(..., test_size=0.2, random_state=42)` on raw numeric variables for DT, RF, GBC.
- Line 195 evaluated `accuracy_score(Y_test, y_pred1)` where `Y_test` was from `random_state=42` while `y_pred1` had been predicted from `X_test` generated with `random_state=40`! This compared predictions against mismatched labels from an entirely different split.

### 4.5 Bug 5: Duplicate Row Inflation (Pseudo-Generalization)
Splitting the raw 1,025-row dataset at random resulted in nearly identical duplicates appearing simultaneously in training and test sets. When evaluated on truly distinct patients (302 deduplicated records), performance metrics drop to realistic clinical levels (~80-87% accuracy). The original script created an illusion of near-perfect accuracy through duplicate contamination.

### 4.6 Bug 6: Naked Serialized Estimator Without Preprocessing Pipeline
`joblib.dump(rf, 'model_joblib_heart')` saved an estimator fitted on raw unscaled integers. If any continuous scaling or category handling is required, a raw estimator has no self-contained transformation pipeline, creating silent failure modes during deployment.

---

## 5. Security and Privacy Audit

1. **Unsafe Joblib Deserialization:** The original Tkinter script loaded `model_joblib_heart` on every single click using `joblib.load()` from an unverified local path without integrity checks or version validation.
2. **Missing Input Bounds & Type Checking:** The Tkinter UI performed unchecked `int()` casting that raised uncaught `ValueError` on empty inputs, strings, or decimal ages.
3. **Absence of Rate Limiting / DoS Protection:** No API layer existed; exposing model inference directly without payload validation or size limits presents denial-of-service risks.
4. **Data Privacy:** While `heart.csv` contains de-identified academic benchmark records from 1988 with no HIPAA identifiers, the system must not persist patient health information (PHI) or store raw prediction inputs indefinitely without user consent.

---

## 6. Proposed Target Architecture

```
heart-disease-prediction/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                  # FastAPI application with CORS, exception handlers
│   │   ├── config.py                # Environment and path configurations
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── routes_health.py     # GET /api/health
│   │   │   ├── routes_model.py      # GET /api/model/info, GET /api/model/metrics
│   │   │   └── routes_predict.py    # POST /api/predict, session history endpoints
│   │   └── schemas/
│   │       ├── __init__.py
│   │       ├── patient.py           # Pydantic schema for the 13 clinical features
│   │       └── prediction.py        # Response models, risk assessments, metrics schemas
│   ├── ml/
│   │   ├── __init__.py
│   │   ├── schema.py                # Canonical feature definitions, ranges, categoricals
│   │   ├── data.py                  # Data loading, duplicate analysis, validation, splits
│   │   ├── train.py                 # Multi-model benchmarking, CV, pipeline assembly
│   │   ├── evaluate.py              # Stratified test evaluation, ROC, confusion matrix
│   │   └── predict.py               # Safe inference service with pipeline loader
│   ├── models/                      # Serialized pipelines (.joblib)
│   ├── artifacts/                   # Versioned metadata.json, metrics.json, plots
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/              # Layout, Navbar, Sidebar, MetricCard, RiskGauge
│   │   ├── pages/                   # Overview, NewPrediction, History, Performance, About
│   │   ├── services/api.ts          # Strongly typed client for FastAPI backend
│   │   ├── types/                   # TypeScript interfaces matching backend schemas
│   │   └── index.css                # Polished design system (clinical SaaS aesthetics)
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
├── data/
│   ├── heart.csv                    # Original raw dataset preserved
│   └── heart_cleaned.csv            # Documented 302-row deduplicated dataset
├── tests/
│   ├── backend/
│   │   ├── test_data.py             # Data integrity, duplicate tests, schema validation
│   │   ├── test_ml.py               # Pipeline tests, regression test for p8/p9 bug
│   │   └── test_api.py              # FastAPI endpoint tests, error handlers
│   └── frontend/                    # Component & state tests
├── docs/
│   ├── PROJECT_AUDIT.md             # This document
│   ├── MODEL_CARD.md                # Comprehensive model card & clinical disclaimers
│   └── TEST_REPORT.md               # Empirical test results and verification log
├── scripts/
│   └── start-dev.ps1                # Automated Windows PowerShell developer launcher
├── .env.example
├── .gitignore
└── README.md
```

---

## 7. Verification Plan & Test Strategy

1. **Dataset Integrity Tests:** Validate schema adherence, column data types, missing value assertions, duplicate detection, and absence of target conflicts.
2. **ML Pipeline Tests:** Verify that preprocessing fits solely on training folds; test stratified 80/20 train/test splitting; test 5-fold cross-validation; verify pipeline reproducibility across random seeds; test artifact serialization and deserialization.
3. **Specific Bug Regression Tests:** 
   - Test that index 8 receives `exang` and NOT `thalach`.
   - Test that `oldpeak` (float) is properly accepted and not truncated.
   - Test that model fitting NEVER receives `X_test`.
4. **API Contract Tests:** Test `/api/health`, `/api/model/info`, `/api/model/metrics`, and `/api/predict` with valid payloads, out-of-range payloads, missing attributes, and corrupt payloads.
5. **Frontend & Browser Verification:** Validate all 13 fields render, inline validation fires on out-of-bound values, predictions display model confidence and risk stratification, and no console errors occur.
