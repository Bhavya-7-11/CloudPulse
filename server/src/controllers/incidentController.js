import * as incidentService from "../services/incidentService.js";

export const createIncident = async (req, res) => {
  const incident = await incidentService.createIncident(req.body);

  res.status(201).json({
    success: true,
    data: incident,
  });
};

export const getIncidents = async (req, res) => {
  const { incidents, pagination } =
    await incidentService.getIncidents(req.query);

  res.status(200).json({
    success: true,
    count: incidents.length,
    data: incidents,
    pagination,
  });
};

export const getIncidentById = async (req, res) => {
  const incident =
    await incidentService.getIncidentById(req.params.id);

  res.status(200).json({
    success: true,
    data: incident,
  });
};

export const updateIncident = async (req, res) => {
  const incident = await incidentService.updateIncident(
    req.params.id,
    req.body
  );

  res.status(200).json({
    success: true,
    data: incident,
  });
};

export const deleteIncident = async (req, res) => {
  await incidentService.deleteIncident(req.params.id);

  res.status(200).json({
    success: true,
    message: "Incident deleted successfully",
  });
};