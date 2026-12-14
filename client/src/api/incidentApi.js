import api from "./axios.js";

export const getIncidents = async (params = {}) => {
  const response = await api.get("/incidents", {
    params,
  });

  return response.data;
};

export const getIncidentById = async (id) => {
  const response = await api.get(`/incidents/${id}`);

  return response.data.data;
};

export const createIncident = async (data) => {
  const response = await api.post("/incidents", data);

  return response.data.data;
};

export const updateIncident = async (id, data) => {
  const response = await api.patch(
    `/incidents/${id}`,
    data
  );

  return response.data.data;
};

export const deleteIncident = async (id) => {
  const response = await api.delete(`/incidents/${id}`);

  return response.data;
};