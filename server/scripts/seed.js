import "dotenv/config";
import mongoose from "mongoose";
import Incident from "../src/models/Incident.js";

const HOUR = 60 * 60 * 1000;
const now = Date.now();

const demoIncidents = [
  {
    title: "Production Kubernetes Node Failure",
    description:
      "Multiple worker nodes are unavailable, causing application pods to remain in a pending state.",
    service: "Kubernetes Cluster",
    category: "Compute",
    severity: "Critical",
    status: "Investigating",
    assignedTo: "Platform Engineering",
    ageHours: 8,
  },
  {
    title: "Database Replication Lag",
    description:
      "Database read replicas are experiencing significant replication delays, affecting data consistency.",
    service: "PostgreSQL Primary Cluster",
    category: "Database",
    severity: "High",
    status: "Open",
    assignedTo: "Database Engineering",
    ageHours: 12,
  },
  {
    title: "Object Storage Upload Failures",
    description:
      "Customer file uploads are intermittently failing due to storage service connectivity issues.",
    service: "Object Storage Service",
    category: "Storage",
    severity: "High",
    status: "Investigating",
    assignedTo: "Cloud Infrastructure",
    ageHours: 5,
  },
  {
    title: "Load Balancer Health Check Failure",
    description:
      "Several application instances are failing load balancer health checks, reducing available capacity.",
    service: "Production Load Balancer",
    category: "Network",
    severity: "Critical",
    status: "Open",
    assignedTo: "",
    ageHours: 26,
  },
  {
    title: "Authentication Service Timeout",
    description:
      "Users are experiencing intermittent authentication timeouts during peak traffic periods.",
    service: "Identity Service",
    category: "Application",
    severity: "High",
    status: "Resolved",
    assignedTo: "Backend Engineering",
    ageHours: 30,
    resolutionHours: 2,
    resolutionNotes:
      "Optimized connection pooling and increased authentication service capacity.",
  },
  {
    title: "Redis Cache Memory Pressure",
    description:
      "Cache memory utilization has exceeded the configured warning threshold.",
    service: "Redis Cache",
    category: "Database",
    severity: "Medium",
    status: "Investigating",
    assignedTo: "Platform Engineering",
    ageHours: 10,
  },
  {
    title: "DNS Resolution Interruption",
    description:
      "Internal service discovery experienced intermittent DNS resolution failures.",
    service: "Internal DNS",
    category: "Network",
    severity: "Critical",
    status: "Resolved",
    assignedTo: "Network Engineering",
    ageHours: 48,
    resolutionHours: 1.5,
    resolutionNotes:
      "Corrected DNS forwarding configuration and verified internal service connectivity.",
  },
  {
    title: "Background Job Queue Backlog",
    description:
      "Asynchronous processing jobs are accumulating faster than available workers can process them.",
    service: "Background Worker Service",
    category: "Application",
    severity: "Medium",
    status: "Open",
    assignedTo: "Backend Engineering",
    ageHours: 7,
  },
  {
    title: "Scheduled Backup Verification Failure",
    description:
      "The scheduled database backup verification job failed during its integrity check.",
    service: "Backup Management",
    category: "Storage",
    severity: "High",
    status: "Resolved",
    assignedTo: "Database Engineering",
    ageHours: 72,
    resolutionHours: 4,
    resolutionNotes:
      "Regenerated the backup and successfully completed the integrity verification.",
  },
  {
    title: "Monitoring Agent Disconnected",
    description:
      "A monitoring agent stopped reporting infrastructure metrics from a staging instance.",
    service: "Infrastructure Monitoring",
    category: "Other",
    severity: "Low",
    status: "Open",
    assignedTo: "",
    ageHours: 3,
  },
  {
    title: "Virtual Machine CPU Saturation",
    description:
      "Production compute instances are experiencing sustained CPU utilization above normal operating levels.",
    service: "Compute Instance Pool",
    category: "Compute",
    severity: "High",
    status: "Investigating",
    assignedTo: "Cloud Infrastructure",
    ageHours: 15,
  },
  {
    title: "Application Logging Delay",
    description:
      "Centralized application logs are arriving several minutes later than expected.",
    service: "Log Aggregation Pipeline",
    category: "Other",
    severity: "Low",
    status: "Resolved",
    assignedTo: "DevOps Engineering",
    ageHours: 96,
    resolutionHours: 3,
    resolutionNotes:
      "Increased log processing capacity and cleared the ingestion backlog.",
  },
  {
    title: "Persistent Volume Capacity Warning",
    description:
      "Persistent storage utilization has exceeded eighty-five percent of allocated capacity.",
    service: "Persistent Volume Storage",
    category: "Storage",
    severity: "Medium",
    status: "Open",
    assignedTo: "Cloud Infrastructure",
    ageHours: 28,
  },
  {
    title: "Payment Service Elevated Error Rate",
    description:
      "The payment processing service is returning elevated server errors for customer transactions.",
    service: "Payment Processing API",
    category: "Application",
    severity: "Critical",
    status: "Investigating",
    assignedTo: "Backend Engineering",
    ageHours: 2,
  },
  {
    title: "Container Registry Access Failure",
    description:
      "Deployment pipelines were unable to retrieve container images from the internal registry.",
    service: "Container Registry",
    category: "Compute",
    severity: "Medium",
    status: "Resolved",
    assignedTo: "DevOps Engineering",
    ageHours: 120,
    resolutionHours: 2.5,
    resolutionNotes:
      "Renewed registry credentials and verified successful image retrieval.",
  },
];

function prepareIncident(item) {
  const {
    ageHours,
    resolutionHours,
    ...incident
  } = item;

  const createdAt = new Date(now - ageHours * HOUR);

  const resolvedAt =
    incident.status === "Resolved"
      ? new Date(
          createdAt.getTime() + resolutionHours * HOUR
        )
      : null;

  const timeline = [
    {
      action: "Created",
      message: "Incident reported",
      timestamp: createdAt,
    },
  ];

  if (incident.status !== "Open") {
    timeline.push({
      action: "Status Changed",
      message: "Open → Investigating",
      timestamp: new Date(
        createdAt.getTime() + 15 * 60 * 1000
      ),
    });
  }

  if (incident.status === "Resolved") {
    timeline.push({
      action: "Status Changed",
      message: "Investigating → Resolved",
      timestamp: resolvedAt,
    });
  }

  return {
    ...incident,
    title: `[DEMO] ${incident.title}`,
    createdAt,
    updatedAt:
      timeline[timeline.length - 1].timestamp,
    resolvedAt,
    resolutionNotes: incident.resolutionNotes || "",
    timeline,
  };
}

async function seedDatabase() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is not configured.");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB connected.");
    console.log(`Database: ${mongoose.connection.name}`);

    let inserted = 0;
    let skipped = 0;

    for (const item of demoIncidents) {
      const incident = prepareIncident(item);

      const existing = await Incident.exists({
        title: incident.title,
      });

      if (existing) {
        skipped++;
        continue;
      }

      await Incident.create(incident);
      inserted++;
    }

    console.log("\nCloudPulse database seeding completed.");
    console.log(`Inserted: ${inserted}`);
    console.log(`Skipped existing: ${skipped}`);

    const total = await Incident.countDocuments();

    console.log(`Total incidents in database: ${total}`);
  } catch (error) {
    console.error("Database seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();