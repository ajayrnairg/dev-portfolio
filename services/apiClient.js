import axios from "axios";
import loadingService from "./loadingService";

const DEFAULT_API_URL =
  process.env.NODE_ENV === "development"
    ? "http://localhost:8080"
    : "https://portfolio-backend-fsqx.onrender.com";

export const BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL
).replace(/\/+$/, "");

export function extractApiError(error, fallback = "Request failed. Please try again.") {
  if (!error) return fallback;
  const data = error.response?.data;
  if (data) {
    if (typeof data.message === "string" && data.message.trim()) {
      return data.message;
    }
    if (data.fieldErrors && typeof data.fieldErrors === "object") {
      const first = Object.values(data.fieldErrors).find(Boolean);
      if (first) return String(first);
    }
    if (typeof data.error === "string" && data.error.trim()) {
      return data.error;
    }
  }
  if (typeof error.message === "string" && error.message.trim()) {
    return error.message;
  }
  return fallback;
}

function attachLoadingInterceptors(instance, { redirectOnAuthError = false } = {}) {
  instance.interceptors.request.use(
    (config) => {
      if (!config.skipGlobalLoading) {
        loadingService.increment();
      }
      return config;
    },
    (error) => {
      if (!error.config?.skipGlobalLoading) {
        loadingService.decrement();
      }
      return Promise.reject(error);
    }
  );

  instance.interceptors.response.use(
    (response) => {
      if (!response.config?.skipGlobalLoading) {
        loadingService.decrement();
      }
      return response;
    },
    (error) => {
      if (!error.config?.skipGlobalLoading) {
        loadingService.decrement();
      }
      if (error.response) {
        const { status } = error.response;
        if (redirectOnAuthError && (status === 401 || status === 403)) {
          if (typeof window !== "undefined" && window.location.pathname !== "/anuvadamForEntering") {
            window.location.href = "/anuvadamForEntering";
          }
        }
        if (status === 503) {
          console.error("Backend service is waking up. Please try again in a moment.");
        }
        console.error(`API Error [${status}]:`, error.response.data);
      } else if (error.request) {
        console.error("No response received:", error.request);
      } else {
        console.error("Request setup error:", error.message);
      }
      return Promise.reject(error);
    }
  );
}

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 45000,
  headers: {
    "Content-Type": "application/json",
  },
});

export const adminClient = axios.create({
  baseURL: "/api",
  timeout: 45000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

attachLoadingInterceptors(apiClient, { redirectOnAuthError: false });
attachLoadingInterceptors(adminClient, { redirectOnAuthError: true });

export default apiClient;
