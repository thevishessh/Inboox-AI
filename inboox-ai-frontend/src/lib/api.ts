import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://inboox-aiinboox-ai-backend.onrender.com/api";

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// A missing or expired token comes back as 401/403; send the user to log in instead of leaving a broken screen
api.interceptors.response.use(undefined, (error) => {
  const status = error.response?.status;
  const isAuthCall = error.config?.url?.startsWith("/auth/");
  if ((status === 401 || status === 403) && !isAuthCall) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  }
  return Promise.reject(error);
});

export default api;
