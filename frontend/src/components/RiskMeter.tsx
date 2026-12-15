import React from "react";
import { ShieldCheck, AlertTriangle, Info } from "./icons";

interface RiskMeterProps {
  probability: number | null;
  riskLevel: "Low" | "Moderate" | "Elevated" | "High";
  label: string;
}

export const RiskMeter: React.FC<RiskMeterProps> = ({
  probability,
  riskLevel,
  label,
}) => {
  const percentage = probability !== null ? Math.round(probability * 100) : null;

  const getRiskColor = (level: string) => {
    switch (level) {
      case "Low":
        return { text: "#059669", bg: "#ecfdf5", border: "#a7f3d0", bar: "#10b981" };
      case "Moderate":
        return { text: "#d97706", bg: "#fffbeb", border: "#fde68a", bar: "#f59e0b" };
      case "Elevated":
        return { text: "#ea580c", bg: "#fff7ed", border: "#fed7aa", bar: "#f97316" };
      case "High":
      default:
        return { text: "#dc2626", bg: "#fef2f2", border: "#fecaca", bar: "#ef4444" };
    }
  };

  const colors = getRiskColor(riskLevel);

  return (
    <div
      style={{
        backgroundColor: colors.bg,
        border: `1px solid ${colors.border}`,
        borderRadius: "var(--radius-lg)",
        padding: "24px",
        marginTop: "16px",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
            {riskLevel === "Low" ? (
              <ShieldCheck size={24} color={colors.text} />
            ) : riskLevel === "Moderate" ? (
              <Info size={24} color={colors.text} />
            ) : (
              <AlertTriangle size={24} color={colors.text} />
            )}
            <h3 style={{ fontSize: "1.25rem", fontWeight: 700, color: colors.text }}>
              {label}
            </h3>
          </div>
          <p style={{ fontSize: "0.88rem", color: "var(--text-muted)" }}>
            Stratified Risk Category:{" "}
            <strong style={{ color: colors.text }}>{riskLevel} Risk</strong>
          </p>
        </div>

        {percentage !== null && (
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "2.2rem", fontWeight: 800, color: colors.text, lineHeight: 1 }}>
              {percentage}%
            </div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 500, marginTop: "2px" }}>
              Estimated Model Probability
            </div>
          </div>
        )}
      </div>

      {percentage !== null && (
        <div style={{ marginTop: "18px" }}>
          <div
            style={{
              height: "10px",
              backgroundColor: "rgba(0, 0, 0, 0.08)",
              borderRadius: "var(--radius-full)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${percentage}%`,
                height: "100%",
                backgroundColor: colors.bar,
                borderRadius: "var(--radius-full)",
                transition: "width 0.8s cubic-bezier(0.16, 1, 0.3, 1)",
              }}
            />
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "0.72rem",
              color: "var(--text-muted)",
              marginTop: "6px",
            }}
          >
            <span>0% (Lowest Likelihood)</span>
            <span>Threshold (50%)</span>
            <span>100% (Highest Likelihood)</span>
          </div>
        </div>
      )}
    </div>
  );
};
