export interface PatientInput {
  age: number;
  sex: number;
  cp: number;
  trestbps: number;
  chol: number;
  fbs: number;
  restecg: number;
  thalach: number;
  exang: number;
  oldpeak: number;
  slope: number;
  ca: number;
  thal: number;
}

export interface PredictionResponse {
  id?: string;
  prediction: number;
  label: string;
  probability: number | null;
  probability_percentage: number | null;
  risk_level: "Low" | "Moderate" | "Elevated" | "High";
  explanation: string;
  model_algorithm: string;
  model_version: string;
  timestamp: string;
  input_features: Record<string, number>;
  disclaimer: string;
}

export interface HealthResponse {
  status: string;
  model_loaded: boolean;
  model_algorithm?: string;
  model_version?: string;
  timestamp: string;
}

export interface ModelComparisonItem {
  model_name: string;
  cv_accuracy_mean: number;
  cv_accuracy_std: number;
  cv_f1_mean: number;
  cv_f1_std: number;
  cv_roc_auc_mean: number;
  cv_roc_auc_std: number;
  test_accuracy: number;
  test_precision: number;
  test_recall: number;
  test_specificity: number;
  test_f1: number;
  test_roc_auc: number | null;
}

export interface RocPoint {
  fpr: number;
  tpr: number;
  threshold: number | null;
}

export interface ConfusionMatrixData {
  true_negatives: number;
  false_positives: number;
  false_negatives: number;
  true_positives: number;
  matrix: number[][];
  labels: string[];
}

export interface ModelMetricsResponse {
  model_name: string;
  sample_size: {
    total_deduplicated_patients: number;
    train_observations: number;
    test_observations: number;
    cv_folds: number;
    test_split_ratio: number;
  };
  test_metrics: {
    accuracy: number;
    precision: number;
    recall: number;
    specificity: number;
    f1_score: number;
    roc_auc: number | null;
  };
  cv_validation_metrics: {
    cv_accuracy_mean: number;
    cv_accuracy_std: number;
    cv_f1_mean: number;
    cv_f1_std: number;
    cv_roc_auc_mean: number;
    cv_roc_auc_std: number;
  };
  confusion_matrix: ConfusionMatrixData;
  classification_report: Record<string, any>;
  roc_curve: {
    auc: number | null;
    points: RocPoint[];
  };
  model_comparisons: ModelComparisonItem[];
}

export interface ModelInfoResponse {
  model_name: string;
  champion_algorithm: string;
  model_version: string;
  training_timestamp_utc: string;
  canonical_features: string[];
  continuous_features: string[];
  categorical_features: string[];
  target_labels: Record<string, string>;
  dataset_metadata: {
    raw_row_count: number;
    exact_duplicates: number;
    unique_row_count: number;
    conflicting_target_groups: number;
    sha256?: string;
  };
  feature_specifications: Record<string, any>;
  limitations: string[];
}

export interface HistoryItem {
  id: string;
  prediction: number;
  label: string;
  probability: number | null;
  probability_percentage: number | null;
  risk_level: "Low" | "Moderate" | "Elevated" | "High";
  timestamp: string;
  input_features: Record<string, number>;
}
