export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export const API_ENDPOINTS = {
  BASE: API_BASE_URL,
  ASSISTANT_CHAT: "/api/assistant/chat",
  BINS: "/api/bins",
  ROUTES: "/api/routes",
  REPORTS: "/api/reports",
  PREDICT: "/api/predict",
  CLASSIFY: "/api/classify",
  DASHBOARD: "/api/dashboard",
  HEALTH: "/api/health",
};

export const WASTE_CATEGORIES = {
  WET: "Wet / Organic Waste",
  DRY: "Dry Recyclables",
  EWASTE: "E-Waste & Hazardous",
};

export const BIN_THRESHOLDS = {
  NORMAL_MAX: 70,
  WARNING_MAX: 89,
  OVERFLOW_MIN: 90,
};
