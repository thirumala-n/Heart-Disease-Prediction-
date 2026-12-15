import {
  Stethoscope,
  BarChart3,
  ShieldAlert,
  ArrowRight,
  Database,
  Layers,
  Award,
  History,
} from "../components/icons";
import type { ModelMetricsResponse, ModelInfoResponse, HistoryItem } from "../types";

interface OverviewPageProps {
  metrics: ModelMetricsResponse | null;
  modelInfo: ModelInfoResponse | null;
  history: HistoryItem[];
  onNavigateToPredict: () => void;
  onNavigateToPerformance: () => void;
  onNavigateToHistory: () => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  metrics,
  modelInfo,
  history,
  onNavigateToPredict,
  onNavigateToPerformance,
  onNavigateToHistory,
}) => {
  const testAcc = metrics ? (metrics.test_metrics.accuracy * 100).toFixed(1) : "--";
  const rocAuc = metrics?.roc_curve.auc ? metrics.roc_curve.auc.toFixed(3) : "--";
  const sensitivity = metrics ? (metrics.test_metrics.recall * 100).toFixed(1) : "--";
  const specificity = metrics ? (metrics.test_metrics.specificity * 100).toFixed(1) : "--";
  const totalPatients = metrics ? metrics.sample_size.total_deduplicated_patients : 302;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
      {/* Welcome Banner */}
      <div
        style={{
          background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
          color: "#ffffff",
          borderRadius: "var(--radius-lg)",
          padding: "36px 32px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "24px",
          boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.2)",
        }}
      >
        <div style={{ maxWidth: "650px" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "4px 10px",
              borderRadius: "var(--radius-full)",
              backgroundColor: "rgba(13, 148, 136, 0.2)",
              color: "#2dd4bf",
              fontSize: "0.78rem",
              fontWeight: 600,
              marginBottom: "12px",
            }}
          >
            <Award size={14} />
            <span>AUDITED & REPRODUCIBLE ML PIPELINE</span>
          </div>
          <h2 style={{ fontSize: "1.85rem", fontWeight: 700, letterSpacing: "-0.02em", marginBottom: "8px" }}>
            HeartWise AI Clinical Analytics
          </h2>
          <p style={{ color: "#94a3b8", fontSize: "0.95rem", lineHeight: 1.6 }}>
            A machine-learning decision support platform trained on canonical cardiovascular indicators.
            Features strict data leakage prevention, cross-validated model selection, and calibrated risk stratification.
          </p>
        </div>

        <button
          onClick={onNavigateToPredict}
          className="btn btn-primary"
          style={{ padding: "12px 24px", fontSize: "1rem" }}
        >
          <Stethoscope size={18} />
          <span>New Risk Prediction</span>
          <ArrowRight size={16} />
        </button>
      </div>

      {/* High-Level Performance Metrics */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ backgroundColor: "#f0fdfa", color: "#0d9488" }}>
            <Award size={22} />
          </div>
          <div>
            <div className="stat-value">{testAcc}%</div>
            <div className="stat-label">Held-Out Test Accuracy</div>
            <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: "2px" }}>
              N = 61 unseen patients
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ backgroundColor: "#eff6ff", color: "#2563eb" }}>
            <BarChart3 size={22} />
          </div>
          <div>
            <div className="stat-value">{rocAuc}</div>
            <div className="stat-label">Area Under ROC (AUC)</div>
            <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: "2px" }}>
              Discriminative capacity
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ backgroundColor: "#fef3c7", color: "#d97706" }}>
            <Layers size={22} />
          </div>
          <div>
            <div className="stat-value">{sensitivity}%</div>
            <div className="stat-label">Clinical Sensitivity (Recall)</div>
            <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: "2px" }}>
              Positive class identification
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ backgroundColor: "#f3e8ff", color: "#7e22ce" }}>
            <Database size={22} />
          </div>
          <div>
            <div className="stat-value">{totalPatients}</div>
            <div className="stat-label">Deduplicated Patients</div>
            <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: "2px" }}>
              Zero duplicate contamination
            </div>
          </div>
        </div>
      </div>

      {/* Two Column Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: "24px" }}>
        {/* Model & Architecture Overview */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Layers size={18} color="#0d9488" />
              Active Pipeline Architecture
            </h3>
            <button
              onClick={onNavigateToPerformance}
              className="btn btn-outline btn-sm"
            >
              Full Metrics <ArrowRight size={14} />
            </button>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "0.88rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #f1f5f9" }}>
              <span style={{ color: "var(--text-muted)" }}>Champion Algorithm</span>
              <strong style={{ color: "var(--text-main)" }}>
                {metrics?.model_name || modelInfo?.champion_algorithm || "Support Vector Classifier"}
              </strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #f1f5f9" }}>
              <span style={{ color: "var(--text-muted)" }}>Input Schema</span>
              <strong>13 Canonical Clinical Features</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #f1f5f9" }}>
              <span style={{ color: "var(--text-muted)" }}>Feature Scaling</span>
              <span>StandardScaler (Fit strictly on training set)</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #f1f5f9" }}>
              <span style={{ color: "var(--text-muted)" }}>Categorical Encoding</span>
              <span>OneHotEncoder (handle_unknown='ignore')</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #f1f5f9" }}>
              <span style={{ color: "var(--text-muted)" }}>Validation Strategy</span>
              <span>5-Fold Stratified Cross-Validation (N=241)</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0" }}>
              <span style={{ color: "var(--text-muted)" }}>Test Specificity</span>
              <strong>{specificity}%</strong>
            </div>
          </div>
        </div>

        {/* Recent Session Predictions */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <History size={18} color="#2563eb" />
              Recent Predictions
            </h3>
            {history.length > 0 && (
              <button
                onClick={onNavigateToHistory}
                className="btn btn-outline btn-sm"
              >
                View All ({history.length})
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <div
              style={{
                padding: "36px 20px",
                textAlign: "center",
                color: "var(--text-muted)",
                backgroundColor: "#f8fafc",
                borderRadius: "var(--radius-md)",
                border: "1px dashed var(--border-color)",
              }}
            >
              <Stethoscope size={32} color="#94a3b8" style={{ margin: "0 auto 8px" }} />
              <div style={{ fontWeight: 600, color: "var(--text-main)", marginBottom: "4px" }}>
                No predictions in active session
              </div>
              <p style={{ fontSize: "0.82rem" }}>
                Patient input data is not persisted automatically to safeguard privacy.
                Generate a prediction to see live results.
              </p>
              <button
                onClick={onNavigateToPredict}
                className="btn btn-primary btn-sm"
                style={{ marginTop: "14px" }}
              >
                Submit First Assessment
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {history.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "10px 14px",
                    borderRadius: "var(--radius-sm)",
                    backgroundColor: "#f8fafc",
                    border: "1px solid var(--border-color)",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: "0.88rem" }}>
                      Patient #{item.id} (Age: {item.input_features.age}, {item.input_features.sex === 1 ? "M" : "F"})
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                      {new Date(item.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <span
                      className={`badge badge-${item.risk_level.toLowerCase()}`}
                    >
                      {item.risk_level} Risk ({item.probability_percentage}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Clinical Disclaimer Alert */}
      <div
        style={{
          display: "flex",
          gap: "14px",
          padding: "16px 20px",
          borderRadius: "var(--radius-md)",
          backgroundColor: "#fffbeb",
          border: "1px solid #fde68a",
          color: "#92400e",
          fontSize: "0.85rem",
          lineHeight: 1.5,
        }}
      >
        <ShieldAlert size={22} style={{ flexShrink: 0, marginTop: "2px" }} />
        <div>
          <strong>Responsible Use & Educational Research Notice:</strong> HeartWise AI is an academic machine learning
          decision support model developed for educational and experimental benchmarking purposes. It is not an FDA-cleared
          diagnostic device and should never replace qualified clinical judgment, standard diagnostic ECG interpretations,
          or personal cardiology consultations.
        </div>
      </div>
    </div>
  );
};
