import express from "express";

import * as controller from "../controllers/incidentController.js";

import { validate } from "../middleware/validate.js";

import {
  createIncidentSchema,
  updateIncidentSchema,
} from "../validators/incidentValidator.js";

const router = express.Router();

router
  .route("/")
  .get(controller.getIncidents)
  .post(
    validate(createIncidentSchema),
    controller.createIncident
  );

router
  .route("/:id")
  .get(controller.getIncidentById)
  .patch(
    validate(updateIncidentSchema),
    controller.updateIncident
  )
  .delete(controller.deleteIncident);

export default router;