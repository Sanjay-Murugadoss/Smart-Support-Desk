import axios, { AxiosInstance, InternalAxiosRequestConfig } from "axios";

export const normalizeApiBaseUrl = (
  raw?: string,
  isDev: boolean = import.meta.env.DEV,
): string => {
  const value = (raw || "").trim().replace(/\/+$/, "");
  if (!value) {
    return isDev
      ? "http://localhost:4000/api"
      : "https://smart-support-backend-7md3.onrender.com/api";
  }
  const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  return withProtocol.endsWith("/api") ? withProtocol : `${withProtocol}/api`;
};

const API_BASE = normalizeApiBaseUrl(
  import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL,
);

export const api: AxiosInstance = axios.create({
  baseURL: API_BASE,
  timeout: 60000,
  withCredentials: false,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem("sd_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("sd_token");
      if (typeof window !== "undefined" && window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(err);
  },
);

export default api;
