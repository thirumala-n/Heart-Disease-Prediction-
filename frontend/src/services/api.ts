import type {
  PatientInput,
  PredictionResponse,
  HealthResponse,
  ModelInfoResponse,
  ModelMetricsResponse,
  HistoryItem,
} from "../types";

const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000/api";

class ApiService {
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${API_BASE}${endpoint}`;
    try {
      const response = await fetch(url, {
        headers: {
          "Content-Type": "application/json",
          ...options?.headers,
        },
        ...options,
      });

      if (!response.ok) {
        let errorMsg = `HTTP Error ${response.status}: ${response.statusText}`;
        try {
          const errData = await response.json();
          if (errData.detail) {
            errorMsg = Array.isArray(errData.detail)
              ? errData.detail.map((d: any) => d.msg || JSON.stringify(d)).join(", ")
              : String(errData.detail);
          } else if (errData.message) {
            errorMsg = errData.message;
          }
        } catch (_) {}
        throw new Error(errorMsg);
      }

      return await response.json();
    } catch (err: any) {
      if (err.name === "TypeError" && err.message?.includes("fetch")) {
        throw new Error("Cannot connect to backend server at " + API_BASE + ". Please ensure FastAPI is running.");
      }
      throw err;
    }
  }

  async getHealth(): Promise<HealthResponse> {
    return this.request<HealthResponse>("/health");
  }

  async getModelInfo(): Promise<ModelInfoResponse> {
    return this.request<ModelInfoResponse>("/model/info");
  }

  async getModelMetrics(): Promise<ModelMetricsResponse> {
    return this.request<ModelMetricsResponse>("/model/metrics");
  }

  async predict(patientData: PatientInput): Promise<PredictionResponse> {
    return this.request<PredictionResponse>("/predict", {
      method: "POST",
      body: JSON.stringify(patientData),
    });
  }

  async getHistory(): Promise<HistoryItem[]> {
    return this.request<HistoryItem[]>("/history");
  }

  async clearHistory(): Promise<{ message: string }> {
    return this.request<{ message: string }>("/history", {
      method: "DELETE",
    });
  }
}

export const api = new ApiService();
