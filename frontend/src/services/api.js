import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const SERVER_URL = API_URL.replace(/\/api\/?$/, "");

export const getImageUrl = (url) => {
  if (!url) return "";

  return url.startsWith("http") ? url : `${SERVER_URL}${url}`;
};

const api = axios.create({
  baseURL: API_URL,
});

// Automatically attach the login token to API requests.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
