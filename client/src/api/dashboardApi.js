import api from "./axios.js";

export const getDashboardStats = async () => {
  const response = await api.get("/dashboard/stats");

  return response.data.data;
};

export const getSystemHealth = async () => {
  const response = await api.get("/health");

  return response.data;
};