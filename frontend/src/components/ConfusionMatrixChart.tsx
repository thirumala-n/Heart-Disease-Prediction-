import type { ConfusionMatrixData } from "../types";

interface ConfusionMatrixProps {
  data: ConfusionMatrixData;
}

export const ConfusionMatrixChart: React.FC<ConfusionMatrixProps> = ({ data }) => {
  const { true_negatives, false_positives, false_negatives, true_positives } = data;
  const total = true_negatives + false_positives + false_negatives + true_positives;

  const pct = (val: number) => ((val / total) * 100).toFixed(1);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "12px",
          maxWidth: "540px",
          margin: "0 auto",
          width: "100%",
        }}
      >
        {/* True Negatives */}
        <div
          style={{
            backgroundColor: "#ecfdf5",
            border: "2px solid #a7f3d0",
            borderRadius: "var(--radius-md)",
            padding: "16px",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "#065f46", textTransform: "uppercase" }}>
            True Negative (TN)
          </div>
          <div style={{ fontSize: "2rem", fontWeight: 800, color: "#059669", margin: "4px 0" }}>
            {true_negatives}
          </div>
          <div style={{ fontSize: "0.78rem", color: "#047857" }}>
            {pct(true_negatives)}% of test cohort
          </div>
          <p style={{ fontSize: "0.72rem", color: "#065f46", marginTop: "8px", lineHeight: 1.3 }}>
            Correctly classified as <strong>No Disease</strong>.
          </p>
        </div>

        {/* False Positives */}
        <div
          style={{
            backgroundColor: "#fffbeb",
            border: "2px solid #fde68a",
            borderRadius: "var(--radius-md)",
            padding: "16px",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "#92400e", textTransform: "uppercase" }}>
            False Positive (FP)
          </div>
          <div style={{ fontSize: "2rem", fontWeight: 800, color: "#d97706", margin: "4px 0" }}>
            {false_positives}
          </div>
          <div style={{ fontSize: "0.78rem", color: "#b45309" }}>
            {pct(false_positives)}% of test cohort
          </div>
          <p style={{ fontSize: "0.72rem", color: "#92400e", marginTop: "8px", lineHeight: 1.3 }}>
            Healthy patient incorrectly flagged. May cause unnecessary follow-up testing.
          </p>
        </div>

        {/* False Negatives */}
        <div
          style={{
            backgroundColor: "#fef2f2",
            border: "2px solid #fecaca",
            borderRadius: "var(--radius-md)",
            padding: "16px",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "#991b1b", textTransform: "uppercase" }}>
            False Negative (FN)
          </div>
          <div style={{ fontSize: "2rem", fontWeight: 800, color: "#dc2626", margin: "4px 0" }}>
            {false_negatives}
          </div>
          <div style={{ fontSize: "0.78rem", color: "#b91c1c" }}>
            {pct(false_negatives)}% of test cohort
          </div>
          <p style={{ fontSize: "0.72rem", color: "#991b1b", marginTop: "8px", lineHeight: 1.3 }}>
            <strong>High clinical risk:</strong> Patient with disease missed by model.
          </p>
        </div>

        {/* True Positives */}
        <div
          style={{
            backgroundColor: "#eff6ff",
            border: "2px solid #bfdbfe",
            borderRadius: "var(--radius-md)",
            padding: "16px",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "#1e40af", textTransform: "uppercase" }}>
            True Positive (TP)
          </div>
          <div style={{ fontSize: "2rem", fontWeight: 800, color: "#2563eb", margin: "4px 0" }}>
            {true_positives}
          </div>
          <div style={{ fontSize: "0.78rem", color: "#1d4ed8" }}>
            {pct(true_positives)}% of test cohort
          </div>
          <p style={{ fontSize: "0.72rem", color: "#1e40af", marginTop: "8px", lineHeight: 1.3 }}>
            Correctly classified as <strong>Heart Disease Risk</strong>.
          </p>
        </div>
      </div>

      <div style={{ textAlign: "center", fontSize: "0.78rem", color: "var(--text-muted)" }}>
        Evaluation Sample Size: <strong>{total} unseen patients</strong> from stratified test partition.
      </div>
    </div>
  );
};
