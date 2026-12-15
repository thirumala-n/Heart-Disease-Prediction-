import {
  Activity,
  LayoutDashboard,
  Stethoscope,
  History,
  BarChart3,
  BookOpen,
} from "./icons";
import type { HealthResponse } from "../types";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  health: HealthResponse | null;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  health,
}) => {
  const navItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "predict", label: "New Prediction", icon: Stethoscope },
    { id: "history", label: "Prediction History", icon: History },
    { id: "performance", label: "Model Performance", icon: BarChart3 },
    { id: "about", label: "About the Model", icon: BookOpen },
  ];

  return (
    <aside className="sidebar" aria-label="Main Navigation">
      <div className="sidebar-header">
        <div className="brand-icon">
          <Activity size={22} />
        </div>
        <div>
          <div className="brand-title">HeartWise AI</div>
          <div className="brand-subtitle">Clinical Decision Support</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`nav-item ${isActive ? "active" : ""}`}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="model-health-pill">
          <div
            className={`health-dot ${health?.model_loaded ? "" : "offline"}`}
          />
          <div>
            <div style={{ fontWeight: 600, color: "var(--text-main)" }}>
              {health?.model_loaded ? "Model Ready" : "Connecting..."}
            </div>
            <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>
              {health?.model_version ? `v${health.model_version} • ML API` : "Offline"}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};
