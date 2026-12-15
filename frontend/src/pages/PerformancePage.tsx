import React from "react";
import {
  Award,
  BarChart3,
  CheckCircle2,
  Layers,
  Database,
  Info,
  Activity,
  FileCheck,
} from "../components/icons";
import type { ModelMetricsResponse } from "../types";
import { ConfusionMatrixChart } from "../components/ConfusionMatrixChart";
import { RocCurveView } from "../components/RocCurveView";
import { ModelComparisonBarChart } from "../components/ModelComparisonBarChart";

interface PerformancePageProps {
  metrics: ModelMetricsResponse | null;
  loading: boolean;
  onRefresh: () => void;
}

export const PerformancePage: React.FC<PerformancePageProps> = ({
  metrics,
  loading,
  onRefresh,
}) => {
  if (loading) {
    return (
      <div className="card" style={{ textAlign: "center", padding: "60px 20px" }}>
        <Activity size={36} color="#0d9488" style={{ margin: "0 auto 12px" }} />
        <p style={{ color: "var(--text-muted)" }}>Loading empirical model evaluation metrics from backend...</p>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="card" style={{ textAlign: "center", padding: "60px 20px" }}>
        <Info size={36} color="#d97706" style={{ margin: "0 auto 12px" }} />
        <h3 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: "8px" }}>
          Evaluation Artifact Not Available
        </h3>
        <p style={{ color: "var(--text-muted)", maxWidth: "500px", margin: "0 auto 16px" }}>
          Could not load metrics from the backend. Ensure that <code>backend/ml/train.py</code> has been
          executed to generate <code>metrics.json</code>.
        </p>
        <button onClick={onRefresh} className="btn btn-primary btn-sm">
          Retry Loading Metrics
        </button>
      </div>
    );
  }

  const tm = metrics.test_metrics;
  const sample = metrics.sample_size;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
      {/* Top Evaluation Summary Bar */}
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
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span
              style={{
                fontSize: "0.75rem",
                fontWeight: 700,
                backgroundColor: "#ccfbf1",
                color: "#0f766e",
                padding: "2px 8px",
                borderRadius: "var(--radius-full)",
              }}
            >
              RIGOROUS CROSS-VALIDATION
            </span>
            <span style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
              Deduplicated Patient Evaluation (Zero Data Leakage)
            </span>
          </div>
          <h2 style={{ fontSize: "1.25rem", fontWeight: 700, marginTop: "4px" }}>
            Champion Model: {metrics.model_name}
          </h2>
        </div>

        <button onClick={onRefresh} className="btn btn-outline btn-sm">
          <FileCheck size={14} />
          <span>Re-verify Artifact</span>
        </button>
      </div>

      {/* 6 Key Test Metrics */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ backgroundColor: "#f0fdfa", color: "#0d9488" }}>
            <Award size={20} />
          </div>
          <div>
            <div className="stat-value">{(tm.accuracy * 100).toFixed(1)}%</div>
            <div className="stat-label">Test Accuracy</div>
            <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: "2px" }}>
              N = {sample.test_observations} held-out patients
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ backgroundColor: "#eff6ff", color: "#2563eb" }}>
            <BarChart3 size={20} />
          </div>
          <div>
            <div className="stat-value">{metrics.roc_curve.auc ? metrics.roc_curve.auc.toFixed(3) : "--"}</div>
            <div className="stat-label">Test ROC-AUC</div>
            <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: "2px" }}>
              Area under ROC curve
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ backgroundColor: "#fef3c7", color: "#d97706" }}>
            <Layers size={20} />
          </div>
          <div>
            <div className="stat-value">{(tm.recall * 100).toFixed(1)}%</div>
            <div className="stat-label">Sensitivity (Recall)</div>
            <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: "2px" }}>
              True positive detection rate
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ backgroundColor: "#ecfdf5", color: "#059669" }}>
            <CheckCircle2 size={20} />
          </div>
          <div>
            <div className="stat-value">{(tm.specificity * 100).toFixed(1)}%</div>
            <div className="stat-label">Specificity</div>
            <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: "2px" }}>
              True negative detection rate
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ backgroundColor: "#f3e8ff", color: "#7e22ce" }}>
            <Award size={20} />
          </div>
          <div>
            <div className="stat-value">{(tm.precision * 100).toFixed(1)}%</div>
            <div className="stat-label">Precision</div>
            <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: "2px" }}>
              Positive predictive value
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ backgroundColor: "#fee2e2", color: "#dc2626" }}>
            <Layers size={20} />
          </div>
          <div>
            <div className="stat-value">{(tm.f1_score * 100).toFixed(1)}%</div>
            <div className="stat-label">F1-Score</div>
            <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: "2px" }}>
              Harmonic mean precision & recall
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Confusion Matrix & ROC Curve */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))", gap: "24px" }}>
        {/* Confusion Matrix */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Layers size={18} color="#0d9488" />
              Held-Out Confusion Matrix
            </h3>
            <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
              Test Split: 20% (N = {sample.test_observations})
            </span>
          </div>
          <ConfusionMatrixChart data={metrics.confusion_matrix} />
        </div>

        {/* ROC Curve */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <BarChart3 size={18} color="#2563eb" />
              Receiver Operating Characteristic (ROC)
            </h3>
            <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
              AUC = {metrics.roc_curve.auc ? metrics.roc_curve.auc.toFixed(3) : "N/A"}
            </span>
          </div>
          <RocCurveView
            auc={metrics.roc_curve.auc}
            points={metrics.roc_curve.points}
          />
        </div>
      </div>

      {/* Model Benchmark Comparison Table & Chart */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            <Award size={18} color="#d97706" />
            Classifier Benchmark Comparison (5-Fold Stratified CV on Training Set)
          </h3>
          <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
            Candidate Algorithms Benchmark
          </span>
        </div>

        <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "16px" }}>
          Every candidate classifier was evaluated on identical training folds using 5-fold stratified cross-validation
          with continuous feature standardization and categorical encoding. Hyperparameters were tuned solely on the
          training set to guarantee zero test leakage.
        </p>

        <ModelComparisonBarChart
          comparisons={metrics.model_comparisons}
          championName={metrics.model_name}
        />
      </div>

      {/* Methodology & Data Audit Notes */}
      <div className="card" style={{ backgroundColor: "#f8fafc" }}>
        <h3 className="card-title" style={{ marginBottom: "12px" }}>
          <Database size={18} color="#0d9488" />
          Reproducible Evaluation Methodology
        </h3>

        <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", lineHeight: 1.6, display: "flex", flexDirection: "column", gap: "10px" }}>
          <p>
            <strong>1. Deduplication Rationale:</strong> The source dataset contained 1,025 rows, of which 723 were exact
            duplicates of 302 unique patients. Training on the raw 1,025 rows with standard train-test splitting causes identical
            rows to span both partitions, giving an illusion of near-100% accuracy. By training and evaluating strictly on
            the deduplicated 302 patients (80% train = 241, 20% test = 61), we evaluate authentic out-of-sample generalization.
          </p>
          <p>
            <strong>2. Cross-Validation Selection:</strong> Model selection was governed strictly by training-set 5-fold
            cross-validation F1 and ROC-AUC scores. Test set results were computed once on the untouched held-out partition
            and never used for hyperparameter tuning.
          </p>
          <p>
            <strong>3. Pipelined Transformations:</strong> All preprocessing (scaling and one-hot encoding) is encapsulated
            inside a scikit-learn <code>Pipeline</code> and <code>ColumnTransformer</code>, ensuring test folds and test sets
            are never accessed during fitting.
          </p>
        </div>
      </div>
    </div>
  );
};
