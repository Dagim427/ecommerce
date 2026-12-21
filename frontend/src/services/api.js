import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const SERVER_URL = API_URL.replace(/\/api\/?$/, "");

export const getImageUrl = (url) => {
  if (!url) return "";

  return url.startsWith("http") ? url : `${SERVER_URL}${url}`;
};

const api = axios.create({
  baseURL: API_URL,
  // The login token is an httpOnly cookie. The browser keeps it and sends it
  // with every request. This code never sees the token.
  withCredentials: true,
  headers: {
    // The server requires this header on requests that change data. It is
    // the protection against CSRF (see auth.middleware.js in the backend).
    "X-Requested-With": "XMLHttpRequest",
  },
});

// The login ends after one day. Then forget the user and show the login page.
api.interceptors.response.use(undefined, (error) => {
  const { response, config } = error;

  if (
    response?.status === 401 &&
    localStorage.getItem("user") &&
    !config.url.startsWith("/auth/login")
  ) {
    localStorage.removeItem("user");
    window.location.assign("/login");
  }

  return Promise.reject(error);
});

export default api;
