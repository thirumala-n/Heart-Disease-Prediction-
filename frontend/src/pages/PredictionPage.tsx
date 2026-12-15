import React, { useState } from "react";
import {
  Stethoscope,
  RotateCcw,
  Sparkles,
  AlertCircle,
  CheckCircle,
  Activity,
  Layers,
  HeartPulse,
  Eye,
} from "../components/icons";
import type { PatientInput, PredictionResponse } from "../types";
import { api } from "../services/api";
import { RiskMeter } from "../components/RiskMeter";

interface PredictionPageProps {
  onPredictionComplete?: (result: PredictionResponse) => void;
}

const DEFAULT_FORM: PatientInput = {
  age: 54,
  sex: 1,
  cp: 0,
  trestbps: 130,
  chol: 240,
  fbs: 0,
  restecg: 1,
  thalach: 150,
  exang: 0,
  oldpeak: 1.0,
  slope: 1,
  ca: 0,
  thal: 2,
};

const HEALTHY_PRESET: PatientInput = {
  age: 42,
  sex: 0,
  cp: 1,
  trestbps: 115,
  chol: 185,
  fbs: 0,
  restecg: 0,
  thalach: 172,
  exang: 0,
  oldpeak: 0.0,
  slope: 2,
  ca: 0,
  thal: 1,
};

const AT_RISK_PRESET: PatientInput = {
  age: 63,
  sex: 1,
  cp: 0,
  trestbps: 152,
  chol: 285,
  fbs: 1,
  restecg: 2,
  thalach: 118,
  exang: 1,
  oldpeak: 2.8,
  slope: 1,
  ca: 2,
  thal: 3,
};

export const PredictionPage: React.FC<PredictionPageProps> = ({
  onPredictionComplete,
}) => {
  const [formData, setFormData] = useState<PatientInput>(DEFAULT_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResponse | null>(null);

  const validateField = (name: keyof PatientInput, val: number): string | null => {
    switch (name) {
      case "age":
        if (val < 18 || val > 100) return "Age must be between 18 and 100 years.";
        break;
      case "trestbps":
        if (val < 80 || val > 240) return "Resting BP must be between 80 and 240 mm Hg.";
        break;
      case "chol":
        if (val < 100 || val > 600) return "Cholesterol must be between 100 and 600 mg/dl.";
        break;
      case "thalach":
        if (val < 60 || val > 230) return "Max HR must be between 60 and 230 bpm.";
        break;
      case "oldpeak":
        if (val < 0.0 || val > 8.0) return "ST depression must be between 0.0 and 8.0 mm.";
        break;
      default:
        break;
    }
    return null;
  };

  const handleInputChange = (name: keyof PatientInput, rawValue: string) => {
    const numValue = name === "oldpeak" ? parseFloat(rawValue) || 0 : parseInt(rawValue, 10) || 0;
    setFormData((prev) => ({ ...prev, [name]: numValue }));

    const error = validateField(name, numValue);
    setErrors((prev) => {
      const updated = { ...prev };
      if (error) {
        updated[name] = error;
      } else {
        delete updated[name];
      }
      return updated;
    });
  };

  const validateAll = (): boolean => {
    const newErrors: Record<string, string> = {};
    (Object.keys(formData) as (keyof PatientInput)[]).forEach((key) => {
      const err = validateField(key, formData[key]);
      if (err) newErrors[key] = err;
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAll()) return;

    setLoading(true);
    setApiError(null);

    try {
      const res = await api.predict(formData);
      setResult(res);
      if (onPredictionComplete) onPredictionComplete(res);
    } catch (err: any) {
      setApiError(err.message || "Failed to process prediction request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Top Banner with Presets */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
          backgroundColor: "#ffffff",
          padding: "16px 24px",
          borderRadius: "var(--radius-lg)",
          border: "1px solid var(--border-color)",
        }}
      >
        <div>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 700 }}>Clinical Assessment Input Form</h2>
          <p style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
            Input the 13 canonical clinical attributes to evaluate cardiovascular disease likelihood.
          </p>
        </div>

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => { setFormData(HEALTHY_PRESET); setErrors({}); setResult(null); }}
            className="btn btn-outline btn-sm"
          >
            <Sparkles size={14} color="#059669" />
            <span>Load Healthy Preset</span>
          </button>
          <button
            type="button"
            onClick={() => { setFormData(AT_RISK_PRESET); setErrors({}); setResult(null); }}
            className="btn btn-outline btn-sm"
          >
            <Sparkles size={14} color="#dc2626" />
            <span>Load High Risk Preset</span>
          </button>
          <button
            type="button"
            onClick={() => { setFormData(DEFAULT_FORM); setErrors({}); setResult(null); }}
            className="btn btn-outline btn-sm"
          >
            <RotateCcw size={14} />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {apiError && (
        <div
          style={{
            padding: "14px 18px",
            backgroundColor: "#fef2f2",
            border: "1px solid #fecaca",
            borderRadius: "var(--radius-md)",
            color: "#991b1b",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            fontSize: "0.88rem",
          }}
        >
          <AlertCircle size={20} />
          <span>{apiError}</span>
        </div>
      )}

      {/* Main Prediction Result Box if available */}
      {result && (
        <div className="card" style={{ border: "2px solid #0d9488", backgroundColor: "#fafdfc" }}>
          <div className="card-header">
            <h3 className="card-title">
              <CheckCircle size={20} color="#0d9488" />
              Prediction Assessment Result
            </h3>
            <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
              ID: <strong>#{result.id}</strong> • Model: {result.model_algorithm} ({result.model_version})
            </span>
          </div>

          <RiskMeter
            probability={result.probability}
            riskLevel={result.risk_level}
            label={result.label}
          />

          <div style={{ marginTop: "16px", padding: "14px 18px", backgroundColor: "#ffffff", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)" }}>
            <h4 style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--text-main)", marginBottom: "4px" }}>
              Clinical Context & Interpretation
            </h4>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
              {result.explanation}
            </p>
          </div>

          <div style={{ marginTop: "12px", fontSize: "0.75rem", color: "var(--text-muted)", fontStyle: "italic" }}>
            {result.disclaimer}
          </div>
        </div>
      )}

      {/* Prediction Form */}
      <form onSubmit={handleSubmit}>
        {/* Section 1: Demographics & Baseline Vitals */}
        <div className="form-section">
          <div className="form-section-header">
            <div className="form-section-title">
              <HeartPulse size={18} color="#0d9488" />
              Section 1: Demographics & Resting Baseline
            </div>
            <div className="form-section-desc">
              Patient baseline physiological measurements recorded upon clinic admission.
            </div>
          </div>

          <div className="form-grid">
            {/* Age */}
            <div className="form-group">
              <label className="form-label" htmlFor="age">
                <span>Age</span>
                <span className="form-label-hint">years [18 - 100]</span>
              </label>
              <input
                id="age"
                type="number"
                className="form-input"
                value={formData.age}
                onChange={(e) => handleInputChange("age", e.target.value)}
                min={18}
                max={100}
                required
              />
              {errors.age && <div className="form-error">{errors.age}</div>}
            </div>

            {/* Sex */}
            <div className="form-group">
              <label className="form-label" htmlFor="sex">
                <span>Biological Sex</span>
              </label>
              <select
                id="sex"
                className="form-select"
                value={formData.sex}
                onChange={(e) => handleInputChange("sex", e.target.value)}
              >
                <option value={1}>Male (1)</option>
                <option value={0}>Female (0)</option>
              </select>
            </div>

            {/* Resting Blood Pressure */}
            <div className="form-group">
              <label className="form-label" htmlFor="trestbps">
                <span>Resting Blood Pressure</span>
                <span className="form-label-hint">mm Hg [80 - 240]</span>
              </label>
              <input
                id="trestbps"
                type="number"
                className="form-input"
                value={formData.trestbps}
                onChange={(e) => handleInputChange("trestbps", e.target.value)}
                min={80}
                max={240}
                required
              />
              {errors.trestbps && <div className="form-error">{errors.trestbps}</div>}
            </div>

            {/* Fasting Blood Sugar */}
            <div className="form-group">
              <label className="form-label" htmlFor="fbs">
                <span>Fasting Blood Sugar</span>
                <span className="form-label-hint">&gt; 120 mg/dl</span>
              </label>
              <select
                id="fbs"
                className="form-select"
                value={formData.fbs}
                onChange={(e) => handleInputChange("fbs", e.target.value)}
              >
                <option value={0}>Normal: &le; 120 mg/dl (0)</option>
                <option value={1}>Elevated: &gt; 120 mg/dl (1)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Clinical Symptoms */}
        <div className="form-section">
          <div className="form-section-header">
            <div className="form-section-title">
              <Activity size={18} color="#2563eb" />
              Section 2: Chest Discomfort & Exertional Symptoms
            </div>
            <div className="form-section-desc">
              Patient reported chest pain presentation and response to treadmill exertion.
            </div>
          </div>

          <div className="form-grid">
            {/* Chest Pain Type */}
            <div className="form-group">
              <label className="form-label" htmlFor="cp">
                <span>Chest Pain Type (CP)</span>
              </label>
              <select
                id="cp"
                className="form-select"
                value={formData.cp}
                onChange={(e) => handleInputChange("cp", e.target.value)}
              >
                <option value={0}>0: Typical Angina (substernal exertional pressure)</option>
                <option value={1}>1: Atypical Angina (atypical presentation)</option>
                <option value={2}>2: Non-Anginal Pain (musculoskeletal / pleuritic)</option>
                <option value={3}>3: Asymptomatic (absence of subjective chest pain)</option>
              </select>
            </div>

            {/* Exercise-Induced Angina */}
            <div className="form-group">
              <label className="form-label" htmlFor="exang">
                <span>Exercise-Induced Angina</span>
                <span className="form-label-hint">during stress test</span>
              </label>
              <select
                id="exang"
                className="form-select"
                value={formData.exang}
                onChange={(e) => handleInputChange("exang", e.target.value)}
              >
                <option value={0}>0: No (no exertional angina)</option>
                <option value={1}>1: Yes (angina provoked by exertion)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 3: Diagnostic Stress & ECG Measurements */}
        <div className="form-section">
          <div className="form-section-header">
            <div className="form-section-title">
              <Layers size={18} color="#7e22ce" />
              Section 3: Diagnostic Stress Test & Electrocardiography
            </div>
            <div className="form-section-desc">
              Physiological responses during exercise treadmill stress testing and 12-lead ECG.
            </div>
          </div>

          <div className="form-grid">
            {/* Resting ECG */}
            <div className="form-group">
              <label className="form-label" htmlFor="restecg">
                <span>Resting Electrocardiogram</span>
              </label>
              <select
                id="restecg"
                className="form-select"
                value={formData.restecg}
                onChange={(e) => handleInputChange("restecg", e.target.value)}
              >
                <option value={0}>0: Normal resting trace</option>
                <option value={1}>1: ST-T Wave Abnormality (T-inversion / ST depression)</option>
                <option value={2}>2: Left Ventricular Hypertrophy (Estes criteria)</option>
              </select>
            </div>

            {/* Serum Cholesterol */}
            <div className="form-group">
              <label className="form-label" htmlFor="chol">
                <span>Serum Total Cholesterol</span>
                <span className="form-label-hint">mg/dl [100 - 600]</span>
              </label>
              <input
                id="chol"
                type="number"
                className="form-input"
                value={formData.chol}
                onChange={(e) => handleInputChange("chol", e.target.value)}
                min={100}
                max={600}
                required
              />
              {errors.chol && <div className="form-error">{errors.chol}</div>}
            </div>

            {/* Max Heart Rate */}
            <div className="form-group">
              <label className="form-label" htmlFor="thalach">
                <span>Maximum Heart Rate Achieved</span>
                <span className="form-label-hint">bpm [60 - 230]</span>
              </label>
              <input
                id="thalach"
                type="number"
                className="form-input"
                value={formData.thalach}
                onChange={(e) => handleInputChange("thalach", e.target.value)}
                min={60}
                max={230}
                required
              />
              {errors.thalach && <div className="form-error">{errors.thalach}</div>}
            </div>

            {/* ST Depression (oldpeak) */}
            <div className="form-group">
              <label className="form-label" htmlFor="oldpeak">
                <span>ST Depression (Oldpeak)</span>
                <span className="form-label-hint">mm [0.0 - 8.0]</span>
              </label>
              <input
                id="oldpeak"
                type="number"
                step="0.1"
                className="form-input"
                value={formData.oldpeak}
                onChange={(e) => handleInputChange("oldpeak", e.target.value)}
                min={0}
                max={8}
                required
              />
              {errors.oldpeak && <div className="form-error">{errors.oldpeak}</div>}
            </div>

            {/* Slope */}
            <div className="form-group">
              <label className="form-label" htmlFor="slope">
                <span>Peak Exercise ST Segment Slope</span>
              </label>
              <select
                id="slope"
                className="form-select"
                value={formData.slope}
                onChange={(e) => handleInputChange("slope", e.target.value)}
              >
                <option value={0}>0: Upsloping (typically benign / normal recovery)</option>
                <option value={1}>1: Flat (horizontal ST depression; often ischemic)</option>
                <option value={2}>2: Downsloping (strongly associated with severe CAD)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 4: Cardiac Imaging & Fluoroscopy */}
        <div className="form-section">
          <div className="form-section-header">
            <div className="form-section-title">
              <Eye size={18} color="#d97706" />
              Section 4: Diagnostic Imaging & Nuclear Scintigraphy
            </div>
            <div className="form-section-desc">
              Fluoroscopic vessel count and Thallium myocardial nuclear perfusion scan.
            </div>
          </div>

          <div className="form-grid">
            {/* Number of Major Vessels */}
            <div className="form-group">
              <label className="form-label" htmlFor="ca">
                <span>Major Vessels Colored (Fluoroscopy)</span>
                <span className="form-label-hint">0 - 3 vessels</span>
              </label>
              <select
                id="ca"
                className="form-select"
                value={formData.ca}
                onChange={(e) => handleInputChange("ca", e.target.value)}
              >
                <option value={0}>0 vessels visualized</option>
                <option value={1}>1 vessel visualized</option>
                <option value={2}>2 vessels visualized</option>
                <option value={3}>3 vessels visualized</option>
                <option value={4}>4: Unspecified / encoded missing code</option>
              </select>
            </div>

            {/* Thalassemia */}
            <div className="form-group">
              <label className="form-label" htmlFor="thal">
                <span>Thallium Stress Scintigraphy</span>
              </label>
              <select
                id="thal"
                className="form-select"
                value={formData.thal}
                onChange={(e) => handleInputChange("thal", e.target.value)}
              >
                <option value={1}>1: Normal perfusion</option>
                <option value={2}>2: Fixed defect (prior myocardial infarction)</option>
                <option value={3}>3: Reversible defect (inducible myocardial ischemia)</option>
                <option value={0}>0: Unspecified baseline code</option>
              </select>
            </div>
          </div>
        </div>

        {/* Submit Actions */}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", marginTop: "12px" }}>
          <button
            type="button"
            onClick={() => { setFormData(DEFAULT_FORM); setErrors({}); setResult(null); }}
            className="btn btn-outline"
            disabled={loading}
          >
            Reset Form
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            style={{ padding: "12px 28px", fontSize: "1rem" }}
            disabled={loading}
          >
            <Stethoscope size={18} />
            <span>{loading ? "Analyzing Clinical Features..." : "Evaluate Cardiovascular Risk"}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
