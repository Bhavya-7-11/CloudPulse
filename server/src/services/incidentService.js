import Incident, {
  CATEGORIES,
  SEVERITIES,
  STATUSES,
} from "../models/Incident.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

export const createIncident = async (data) => {
  const incident = await Incident.create({
    ...data,
    status: "Open",

    timeline: [
      {
        action: "Created",
        message: "Incident reported",
      },
    ],
  });

  return incident;
};

export const getIncidents = async (query) => {
  const filter = {};

  const allowedFilters = {
    status: STATUSES,
    severity: SEVERITIES,
    category: CATEGORIES,
  };

  for (const [field, values] of Object.entries(
    allowedFilters
  )) {
    if (query[field] !== undefined) {
      if (!values.includes(query[field])) {
        throw createError(
          `Invalid ${field} filter`,
          400
        );
      }

      filter[field] = query[field];
    }
  }

  if (query.search !== undefined) {
    if (
      typeof query.search !== "string" ||
      query.search.length > 100
    ) {
      throw createError("Invalid search query", 400);
    }

    const search = escapeRegex(query.search.trim());

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { service: { $regex: search, $options: "i" } },
        {
          description: {
            $regex: search,
            $options: "i",
          },
        },
      ];
    }
  }

  if (query.active !== undefined) {
  if (!["true", "false"].includes(query.active)) {
    throw createError("Invalid active filter", 400);
  }

  if (query.active === "true") {
    if (query.status === "Resolved") {
      throw createError(
        "Resolved status cannot be combined with active-only filtering",
        400
      );
    }

    if (!query.status) {
      filter.status = {
        $in: ["Open", "Investigating"],
      };
    }
  }
}

  const page = Number(query.page ?? 1);
  const limit = Number(query.limit ?? 20);

  if (
    !Number.isSafeInteger(page) ||
    page < 1 ||
    page > 10000 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100
  ) {
    throw createError(
      "Invalid pagination parameters",
      400
    );
  }

  const skip = (page - 1) * limit;

  const [incidents, total] = await Promise.all([
    Incident.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Incident.countDocuments(filter),
  ]);

  return {
    incidents,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};
export const getIncidentById = async (id) => {
  const incident = await Incident.findById(id);

  if (!incident) {
    throw createError("Incident not found", 404);
  }

  return incident;
};

export const updateIncident = async (id, data) => {
  const incident = await getIncidentById(id);

  const previousStatus = incident.status;

  const changedFields = Object.keys(data).filter(
    (field) => incident.get(field) !== data[field]
  );

  if (changedFields.length === 0) {
    return incident;
  }

  incident.set(data);

  if (
    incident.status === "Resolved" &&
    !incident.resolutionNotes.trim()
  ) {
    throw createError(
      "Resolution notes are required when resolving an incident",
      400
    );
  }

  if (incident.status !== previousStatus) {
    if (incident.status === "Resolved") {
      incident.resolvedAt = new Date();
    } else if (previousStatus === "Resolved") {
      incident.resolvedAt = null;
    }

    incident.timeline.push({
      action: "Status Changed",
      message: `${previousStatus} → ${incident.status}`,
    });
  }

  const updatedDetails = changedFields.filter(
    (field) => field !== "status"
  );

  if (updatedDetails.length > 0) {
    incident.timeline.push({
      action: "Updated",
      message: `Fields updated: ${updatedDetails.join(", ")}`,
    });
  }

  // Retain the most recent 100 activity events.
  if (incident.timeline.length > 100) {
    incident.timeline = incident.timeline.slice(-100);
  }

  await incident.save();

  return incident;
};
export const deleteIncident = async (id) => {
  const incident = await Incident.findByIdAndDelete(id);

  if (!incident) {
    throw createError("Incident not found", 404);
  }

  return incident;
};