import { z } from "zod";

import {
  CATEGORIES,
  SEVERITIES,
  STATUSES,
} from "../models/Incident.js";

const incidentFields = {
  title: z.string().trim().min(3).max(200),

  description: z.string().trim().min(10).max(5000),

  service: z.string().trim().min(1).max(100),

  category: z.enum(CATEGORIES),

  severity: z.enum(SEVERITIES),

  assignedTo: z.string().trim().max(100),

  resolutionNotes: z.string().trim().max(3000),
};

export const createIncidentSchema = z
  .object({
    ...incidentFields,

    severity: incidentFields.severity.default("Medium"),

    assignedTo: incidentFields.assignedTo.default(""),

    resolutionNotes:
      incidentFields.resolutionNotes.default(""),
  })
  .strict();

export const updateIncidentSchema = z
  .object({
    ...incidentFields,
    status: z.enum(STATUSES),
  })
  .partial()
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one field must be provided",
    }
  );