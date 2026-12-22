
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

// Har request ke sath JWT token bhejna
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Token invalid ya expire ho to Login page par bhejna
API.interceptors.response.use(
  (response) => {
    return response;
  },

  (error) => {
    if (error.response?.status === 401) {
      const requestURL = error.config?.url || "";

      // Login/signup ke errors par redirect nahi karna
      if (
        !requestURL.includes("/auth/login") &&
        !requestURL.includes("/auth/signup")
      ) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export default API;
