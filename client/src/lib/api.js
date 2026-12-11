import axios from "axios";

export const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;
export const api = axios.create({ baseURL: BACKEND_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.token = token;
  return config;
});

export const errorText = (error) => error.response?.data?.message || error.message || "Something went wrong";
