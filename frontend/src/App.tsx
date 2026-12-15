import { useState, useEffect } from "react";
import { Sidebar } from "./components/Sidebar";
import { Navbar } from "./components/Navbar";
import { OverviewPage } from "./pages/OverviewPage";
import { PredictionPage } from "./pages/PredictionPage";
import { HistoryPage } from "./pages/HistoryPage";
import { PerformancePage } from "./pages/PerformancePage";
import { AboutPage } from "./pages/AboutPage";
import type {
  HealthResponse,
  ModelMetricsResponse,
  ModelInfoResponse,
  HistoryItem,
  PredictionResponse,
} from "./types";
import { api } from "./services/api";

export function App() {
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [metrics, setMetrics] = useState<ModelMetricsResponse | null>(null);
  const [modelInfo, setModelInfo] = useState<ModelInfoResponse | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loadingMetrics, setLoadingMetrics] = useState<boolean>(false);

  // Load initial backend status and metadata
  useEffect(() => {
    fetchHealth();
    fetchModelInfo();
    fetchMetrics();
    fetchHistory();
  }, []);

  const fetchHealth = async () => {
    try {
      const res = await api.getHealth();
      setHealth(res);
    } catch (_) {
      setHealth(null);
    }
  };

  const fetchModelInfo = async () => {
    try {
      const res = await api.getModelInfo();
      setModelInfo(res);
    } catch (_) {
      setModelInfo(null);
    }
  };

  const fetchMetrics = async () => {
    setLoadingMetrics(true);
    try {
      const res = await api.getModelMetrics();
      setMetrics(res);
    } catch (_) {
      setMetrics(null);
    } finally {
      setLoadingMetrics(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await api.getHistory();
      setHistory(res);
    } catch (_) {
      setHistory([]);
    }
  };

  const handlePredictionComplete = (result: PredictionResponse) => {
    const newEntry: HistoryItem = {
      id: result.id || String(Date.now()).slice(-6),
      prediction: result.prediction,
      label: result.label,
      probability: result.probability,
      probability_percentage: result.probability_percentage,
      risk_level: result.risk_level,
      timestamp: result.timestamp,
      input_features: result.input_features,
    };
    setHistory((prev) => [newEntry, ...prev]);
  };

  const getPageHeaderInfo = () => {
    switch (activeTab) {
      case "predict":
        return {
          title: "New Prediction Assessment",
          description: "Enter 13 clinical cardiovascular features for risk evaluation.",
        };
      case "history":
        return {
          title: "Active Session History",
          description: "Transient record of patient predictions processed in this session.",
        };
      case "performance":
        return {
          title: "Empirical Model Performance",
          description: "Held-out test split evaluation metrics and cross-validation benchmarks.",
        };
      case "about":
        return {
          title: "About the Model & Dataset",
          description: "Provenance, 13-feature definitions, methodology, and limitations.",
        };
      case "overview":
      default:
        return {
          title: "Clinical Analytics Dashboard",
          description: "Cardiovascular risk prediction decision support overview.",
        };
    }
  };

  const headerInfo = getPageHeaderInfo();

  return (
    <div className="app-container">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        health={health}
      />

      <div className="main-wrapper">
        <Navbar
          title={headerInfo.title}
          description={headerInfo.description}
          health={health}
          onNewPredictionClick={
            activeTab !== "predict" ? () => setActiveTab("predict") : undefined
          }
        />

        <main className="page-container">
          {activeTab === "overview" && (
            <OverviewPage
              metrics={metrics}
              modelInfo={modelInfo}
              history={history}
              onNavigateToPredict={() => setActiveTab("predict")}
              onNavigateToPerformance={() => setActiveTab("performance")}
              onNavigateToHistory={() => setActiveTab("history")}
            />
          )}

          {activeTab === "predict" && (
            <PredictionPage
              onPredictionComplete={handlePredictionComplete}
            />
          )}

          {activeTab === "history" && (
            <HistoryPage
              history={history}
              onHistoryCleared={() => setHistory([])}
              onNavigateToPredict={() => setActiveTab("predict")}
            />
          )}

          {activeTab === "performance" && (
            <PerformancePage
              metrics={metrics}
              loading={loadingMetrics}
              onRefresh={fetchMetrics}
            />
          )}

          {activeTab === "about" && (
            <AboutPage modelInfo={modelInfo} />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
