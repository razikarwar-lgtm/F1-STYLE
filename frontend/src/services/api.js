import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api/v1",
});

api.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem("accessToken");
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 403 && error.response?.data?.message?.includes("blocked")) {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");
      window.location.href = "/blocked";
    } else if (status >= 500) {
      window.location.href = "/server-error";
    }
    return Promise.reject(error);
  }
);

export default api;