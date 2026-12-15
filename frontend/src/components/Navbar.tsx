import React from "react";
import { Stethoscope, CheckCircle2, AlertCircle } from "./icons";
import type { HealthResponse } from "../types";

interface NavbarProps {
  title: string;
  description: string;
  health: HealthResponse | null;
  onNewPredictionClick?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  title,
  description,
  health,
  onNewPredictionClick,
}) => {
  return (
    <header className="top-bar">
      <div>
        <h1 className="top-title">{title}</h1>
        <p className="top-desc">{description}</p>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "6px 12px",
            borderRadius: "var(--radius-full)",
            backgroundColor: health?.model_loaded ? "#ecfdf5" : "#fef2f2",
            border: `1px solid ${health?.model_loaded ? "#a7f3d0" : "#fecaca"}`,
            fontSize: "0.8rem",
            fontWeight: 500,
            color: health?.model_loaded ? "#065f46" : "#991b1b",
          }}
        >
          {health?.model_loaded ? (
            <>
              <CheckCircle2 size={15} color="#059669" />
              <span>{health.model_algorithm || "Pipeline Online"}</span>
            </>
          ) : (
            <>
              <AlertCircle size={15} color="#dc2626" />
              <span>API Disconnected</span>
            </>
          )}
        </div>

        {onNewPredictionClick && (
          <button
            onClick={onNewPredictionClick}
            className="btn btn-primary btn-sm"
          >
            <Stethoscope size={16} />
            <span>New Prediction</span>
          </button>
        )}
      </div>
    </header>
  );
};
