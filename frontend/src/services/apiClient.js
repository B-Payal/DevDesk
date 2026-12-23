import axios from "axios";

const TOKEN_KEY = "devdesk_auth_token";
const USER_KEY = "devdesk_auth_user";

const baseURL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");

let unauthorizedHandler = null;

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

export const getStoredToken = () => localStorage.getItem(TOKEN_KEY);

export const setStoredAuth = (token, user) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  }
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
};

export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const clearStoredAuth = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

export const extractApiError = (error, fallback = "Something went wrong") => {
  if (axios.isAxiosError(error)) {
    const serverMessage = error.response?.data?.message;
    if (typeof serverMessage === "string" && serverMessage.trim()) {
      return serverMessage;
    }
    if (error.code === "ERR_NETWORK") {
      return "Unable to reach the DevDesk API server. Ensure the backend is running.";
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
};

const apiClient = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";
    const isAuthEndpoint =
      url.includes("/api/auth/login") || url.includes("/api/auth/register");

    if (status === 401 && !isAuthEndpoint && unauthorizedHandler) {
      unauthorizedHandler(
        error.response?.data?.message || "Your session expired. Please sign in again."
      );
    }

    return Promise.reject(error);
  }
);

export default apiClient;
