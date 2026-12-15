import { useState } from "react";
import {
  History,
  Trash2,
  Download,
  Search,
  Filter,
} from "../components/icons";
import type { HistoryItem } from "../types";
import { api } from "../services/api";

interface HistoryPageProps {
  history: HistoryItem[];
  onHistoryCleared: () => void;
  onNavigateToPredict: () => void;
}

export const HistoryPage = ({
  history,
  onHistoryCleared,
  onNavigateToPredict,
}: HistoryPageProps) => {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [filterRisk, setFilterRisk] = useState<string>("ALL");
  const [showClearModal, setShowClearModal] = useState<boolean>(false);
  const [clearing, setClearing] = useState<boolean>(false);

  const filteredHistory = history.filter((item) => {
    const matchesSearch =
      item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(item.input_features.age).includes(searchTerm);
    const matchesRisk =
      filterRisk === "ALL" || item.risk_level.toUpperCase() === filterRisk;
    return matchesSearch && matchesRisk;
  });

  const handleClear = async () => {
    setClearing(true);
    try {
      await api.clearHistory();
      onHistoryCleared();
      setShowClearModal(false);
    } catch (err) {
      console.error("Failed to clear history", err);
    } finally {
      setClearing(false);
    }
  };

  const exportJSON = () => {
    const dataStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(history, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `heartwise-prediction-history-${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Controls Bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "14px",
          backgroundColor: "#ffffff",
          padding: "16px 20px",
          borderRadius: "var(--radius-lg)",
          border: "1px solid var(--border-color)",
        }}
      >
        <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
          {/* Search */}
          <div style={{ position: "relative", minWidth: "220px" }}>
            <Search
              size={16}
              style={{ position: "absolute", left: "10px", top: "11px", color: "var(--text-muted)" }}
            />
            <input
              type="text"
              placeholder="Search by ID or Age..."
              className="form-input"
              style={{ paddingLeft: "32px", fontSize: "0.85rem", height: "38px" }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Risk Filter */}
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <Filter size={15} color="var(--text-muted)" />
            <select
              className="form-select"
              style={{ fontSize: "0.85rem", height: "38px", padding: "0 10px" }}
              value={filterRisk}
              onChange={(e) => setFilterRisk(e.target.value)}
            >
              <option value="ALL">All Risk Levels</option>
              <option value="LOW">Low Risk</option>
              <option value="MODERATE">Moderate Risk</option>
              <option value="ELEVATED">Elevated Risk</option>
              <option value="HIGH">High Risk</option>
            </select>
          </div>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          {history.length > 0 && (
            <>
              <button
                type="button"
                onClick={exportJSON}
                className="btn btn-outline btn-sm"
              >
                <Download size={14} />
                <span>Export JSON</span>
              </button>
              <button
                type="button"
                onClick={() => setShowClearModal(true)}
                className="btn btn-danger btn-sm"
              >
                <Trash2 size={14} />
                <span>Clear History</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* History Content */}
      {history.length === 0 ? (
        <div
          className="card"
          style={{
            textAlign: "center",
            padding: "60px 20px",
            backgroundColor: "#ffffff",
          }}
        >
          <History size={48} color="#94a3b8" style={{ margin: "0 auto 12px" }} />
          <h3 style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--text-main)", marginBottom: "6px" }}>
            No Session History Available
          </h3>
          <p style={{ fontSize: "0.88rem", color: "var(--text-muted)", maxWidth: "480px", margin: "0 auto 18px" }}>
            HeartWise AI operates on privacy-first session memory. Predictions evaluated during your current
            browser session will appear here until cleared or the session terminates.
          </p>
          <button
            onClick={onNavigateToPredict}
            className="btn btn-primary btn-sm"
          >
            Start a New Assessment
          </button>
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "40px 20px" }}>
          <p style={{ color: "var(--text-muted)" }}>
            No prediction records matched your search filter "{searchTerm || filterRisk}".
          </p>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Record ID</th>
                <th>Time (UTC)</th>
                <th>Patient Details</th>
                <th>Vitals (BP / Chol / HR)</th>
                <th>Model Probability</th>
                <th>Risk Category</th>
                <th>Diagnosis Label</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.map((item) => {
                const p = item.input_features;
                return (
                  <tr key={item.id}>
                    <td>
                      <strong style={{ color: "var(--color-primary)" }}>#{item.id}</strong>
                    </td>
                    <td style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                      {new Date(item.timestamp).toLocaleTimeString()}
                    </td>
                    <td>
                      Age {p.age}, {p.sex === 1 ? "Male" : "Female"}
                    </td>
                    <td>
                      {p.trestbps} mm Hg / {p.chol} mg/dl / {p.thalach} bpm
                    </td>
                    <td>
                      <strong>{item.probability_percentage !== null ? `${item.probability_percentage}%` : "--"}</strong>
                    </td>
                    <td>
                      <span className={`badge badge-${item.risk_level.toLowerCase()}`}>
                        {item.risk_level} Risk
                      </span>
                    </td>
                    <td style={{ fontWeight: 500 }}>
                      {item.label}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Confirmation Modal */}
      {showClearModal && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <h3 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: "8px" }}>
              Clear Active Session History?
            </h3>
            <p style={{ fontSize: "0.88rem", color: "var(--text-muted)", marginBottom: "20px" }}>
              This action will remove all {history.length} recorded prediction records from active memory.
              This cannot be undone.
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <button
                onClick={() => setShowClearModal(false)}
                className="btn btn-outline btn-sm"
                disabled={clearing}
              >
                Cancel
              </button>
              <button
                onClick={handleClear}
                className="btn btn-danger btn-sm"
                disabled={clearing}
              >
                {clearing ? "Clearing..." : "Yes, Clear History"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
