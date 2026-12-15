import type { ModelComparisonItem } from "../types";

interface ModelComparisonProps {
  comparisons: ModelComparisonItem[];
  championName: string;
}

export const ModelComparisonBarChart: React.FC<ModelComparisonProps> = ({
  comparisons,
  championName,
}) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {comparisons.map((model) => {
        const isChampion = model.model_name === championName;
        const cvAccPct = Math.round(model.cv_accuracy_mean * 100);
        const testAccPct = Math.round(model.test_accuracy * 100);
        const f1Pct = Math.round(model.test_f1 * 100);

        return (
          <div
            key={model.model_name}
            style={{
              padding: "14px 18px",
              borderRadius: "var(--radius-md)",
              backgroundColor: isChampion ? "#f0fdfa" : "#ffffff",
              border: `1px solid ${isChampion ? "#99f6e4" : "var(--border-color)"}`,
              boxShadow: isChampion ? "0 2px 8px rgba(13, 148, 136, 0.08)" : "none",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "8px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span
                  style={{
                    fontWeight: 600,
                    fontSize: "0.95rem",
                    color: isChampion ? "#0f766e" : "var(--text-main)",
                  }}
                >
                  {model.model_name}
                </span>
                {isChampion && (
                  <span
                    style={{
                      fontSize: "0.7rem",
                      fontWeight: 700,
                      backgroundColor: "#ccfbf1",
                      color: "#0f766e",
                      padding: "2px 8px",
                      borderRadius: "var(--radius-full)",
                    }}
                  >
                    CHAMPION PIPELINE
                  </span>
                )}
              </div>

              <div style={{ display: "flex", gap: "16px", fontSize: "0.82rem" }}>
                <span>
                  Test Acc: <strong>{testAccPct}%</strong>
                </span>
                <span>
                  CV Acc: <strong>{cvAccPct}%</strong>
                </span>
                <span>
                  F1: <strong>{f1Pct}%</strong>
                </span>
                {model.test_roc_auc && (
                  <span>
                    AUC: <strong>{(model.test_roc_auc).toFixed(2)}</strong>
                  </span>
                )}
              </div>
            </div>

            {/* Visual Bar Comparison */}
            <div
              style={{
                height: "8px",
                width: "100%",
                backgroundColor: "#e2e8f0",
                borderRadius: "var(--radius-full)",
                overflow: "hidden",
                position: "relative",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${testAccPct}%`,
                  backgroundColor: isChampion ? "#0d9488" : "#3b82f6",
                  borderRadius: "var(--radius-full)",
                  transition: "width 0.6s ease",
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
