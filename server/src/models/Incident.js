import mongoose from "mongoose";

export const CATEGORIES = [
  "Compute",
  "Database",
  "Network",
  "Storage",
  "Application",
  "Other",
];

export const SEVERITIES = [
  "Low",
  "Medium",
  "High",
  "Critical",
];

export const STATUSES = [
  "Open",
  "Investigating",
  "Resolved",
];

const timelineSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      enum: [
        "Created",
        "Status Changed",
        "Updated",
      ],
    },

    message: {
      type: String,
      required: true,
      maxlength: 1000,
    },

    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 200,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 5000,
    },

    service: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    category: {
      type: String,
      required: true,
      enum: CATEGORIES,
    },

    severity: {
      type: String,
      enum: SEVERITIES,
      default: "Medium",
      required: true,
    },

    status: {
      type: String,
      enum: STATUSES,
      default: "Open",
      required: true,
    },

    assignedTo: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    resolutionNotes: {
      type: String,
      trim: true,
      maxlength: 3000,
      default: "",
    },

    resolvedAt: {
      type: Date,
      default: null,
    },

    timeline: {
      type: [timelineSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    optimisticConcurrency: true,
  }
);

incidentSchema.index({
  status: 1,
  severity: 1,
});

incidentSchema.index({
  createdAt: -1,
});

incidentSchema.index({
  category: 1,
});

const Incident = mongoose.model(
  "Incident",
  incidentSchema
);

export default Incident;