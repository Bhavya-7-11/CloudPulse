import {
  test,
  before,
  after,
  beforeEach,
} from "node:test";

import assert from "node:assert/strict";
import mongoose from "mongoose";
import request from "supertest";

import app from "../src/app.js";
import Incident from "../src/models/Incident.js";

const TEST_DB_NAME =
  `cloudpulse_test_${process.pid}_${Date.now()}`;

const TEST_DB_URI =
  `mongodb://127.0.0.1:27017/${TEST_DB_NAME}`;

const validIncident = {
  title: "Production API Failure",
  description:
    "Production API requests are failing with server errors.",
  service: "Production API",
  category: "Application",
  severity: "Critical",
  assignedTo: "Backend Engineering",
};

before(async () => {
  await mongoose.connect(TEST_DB_URI);
});

beforeEach(async () => {
  assert.equal(
    mongoose.connection.name,
    TEST_DB_NAME
  );

  await Incident.deleteMany({});
});

after(async () => {
  try {
    if (
      mongoose.connection.readyState === 1 &&
      mongoose.connection.name === TEST_DB_NAME
    ) {
      await mongoose.connection.dropDatabase();
    }
  } finally {
    await mongoose.disconnect();
  }
});

async function createTestIncident(overrides = {}) {
  const response = await request(app)
    .post("/api/incidents")
    .send({
      ...validIncident,
      ...overrides,
    });

  assert.equal(response.status, 201);

  return response.body.data;
}

// TEST 1: API health

test("GET /api/health returns healthy status", async () => {
  const response = await request(app)
    .get("/api/health");

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.database, "connected");
});

// TEST 2: Create incident

test("POST creates and persists a valid incident", async () => {
  const incident = await createTestIncident();

  assert.equal(incident.title, validIncident.title);
  assert.equal(incident.status, "Open");
  assert.equal(incident.severity, "Critical");
  assert.equal(incident.resolvedAt, null);
  assert.equal(incident.timeline.length, 1);

  const stored = await Incident.findById(incident._id);

  assert.ok(stored);
  assert.equal(stored.title, validIncident.title);
});

// TEST 3: Reject invalid input

test("POST rejects missing required fields", async () => {
  const response = await request(app)
    .post("/api/incidents")
    .send({
      title: "X",
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

// TEST 4: Reject invalid severity

test("POST rejects invalid severity", async () => {
  const response = await request(app)
    .post("/api/incidents")
    .send({
      ...validIncident,
      severity: "Extreme",
    });

  assert.equal(response.status, 400);
});

// TEST 5: Retrieve incident

test("GET retrieves an incident by ID", async () => {
  const incident = await createTestIncident();

  const response = await request(app)
    .get(`/api/incidents/${incident._id}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.data._id, incident._id);
});

// TEST 6: Invalid ID

test("GET rejects an invalid incident ID", async () => {
  const response = await request(app)
    .get("/api/incidents/invalid-id");

  assert.equal(response.status, 400);
});

// TEST 7: Nonexistent incident

test("GET returns 404 for a nonexistent incident", async () => {
  const id = new mongoose.Types.ObjectId();

  const response = await request(app)
    .get(`/api/incidents/${id}`);

  assert.equal(response.status, 404);
});

// TEST 8: Status transition

test("PATCH changes incident status and records timeline", async () => {
  const incident = await createTestIncident();

  const response = await request(app)
    .patch(`/api/incidents/${incident._id}`)
    .send({
      status: "Investigating",
    });

  assert.equal(response.status, 200);
  assert.equal(
    response.body.data.status,
    "Investigating"
  );

  assert.ok(
    response.body.data.timeline.some(
      (event) => event.action === "Status Changed"
    )
  );
});

// TEST 9: Resolution notes validation

test("PATCH rejects resolution without notes", async () => {
  const incident = await createTestIncident();

  const response = await request(app)
    .patch(`/api/incidents/${incident._id}`)
    .send({
      status: "Resolved",
    });

  assert.equal(response.status, 400);

  const stored = await Incident.findById(incident._id);

  assert.equal(stored.status, "Open");
});

// TEST 10: Resolve incident

test("PATCH resolves incident and sets resolvedAt", async () => {
  const incident = await createTestIncident();

  const response = await request(app)
    .patch(`/api/incidents/${incident._id}`)
    .send({
      status: "Resolved",
      resolutionNotes:
        "Restored API connectivity and verified service health.",
    });

  assert.equal(response.status, 200);
  assert.equal(response.body.data.status, "Resolved");
  assert.ok(response.body.data.resolvedAt);
});

// TEST 11: Reopen incident

test("PATCH reopens incident and clears resolvedAt", async () => {
  const incident = await createTestIncident();

  const resolved = await request(app)
    .patch(`/api/incidents/${incident._id}`)
    .send({
      status: "Resolved",
      resolutionNotes: "Service connectivity restored.",
    });

  assert.equal(resolved.status, 200);

  const response = await request(app)
    .patch(`/api/incidents/${incident._id}`)
    .send({
      status: "Open",
    });

  assert.equal(response.status, 200);
  assert.equal(response.body.data.status, "Open");
  assert.equal(response.body.data.resolvedAt, null);
});

// TEST 12: Protect internal fields

test("PATCH rejects protected fields", async () => {
  const incident = await createTestIncident();

  const response = await request(app)
    .patch(`/api/incidents/${incident._id}`)
    .send({
      resolvedAt: new Date().toISOString(),
    });

  assert.equal(response.status, 400);
});

// TEST 13: Severity filtering

test("GET filters incidents by severity", async () => {
  await createTestIncident();

  await createTestIncident({
    title: "Low Severity Incident",
    severity: "Low",
  });

  const response = await request(app)
    .get("/api/incidents?severity=Critical");

  assert.equal(response.status, 200);
  assert.equal(response.body.data.length, 1);
  assert.equal(
    response.body.data[0].severity,
    "Critical"
  );
});

// TEST 14: Search

test("GET searches incidents by title", async () => {
  await createTestIncident();

  await createTestIncident({
    title: "Database Connectivity Issue",
  });

  const response = await request(app)
    .get("/api/incidents?search=Database");

  assert.equal(response.status, 200);
  assert.equal(response.body.data.length, 1);
  assert.equal(
    response.body.data[0].title,
    "Database Connectivity Issue"
  );
});

// TEST 15: Pagination

test("GET returns correct pagination metadata", async () => {
  for (let i = 0; i < 3; i++) {
    await createTestIncident({
      title: `Test Incident ${i}`,
    });
  }

  const first = await request(app)
    .get("/api/incidents?page=1&limit=2");

  const second = await request(app)
    .get("/api/incidents?page=2&limit=2");

  assert.equal(first.status, 200);
  assert.equal(second.status, 200);

  assert.equal(first.body.data.length, 2);
  assert.equal(second.body.data.length, 1);

  assert.equal(first.body.pagination.total, 3);
  assert.equal(first.body.pagination.totalPages, 2);

  const ids = [
    ...first.body.data,
    ...second.body.data,
  ].map((incident) => incident._id);

  assert.equal(new Set(ids).size, 3);
});

// TEST 16: Active-only filtering

test("GET active filter excludes resolved incidents", async () => {
  await createTestIncident();

  const incident = await createTestIncident({
    title: "Resolved Service Issue",
  });

  const resolved = await request(app)
    .patch(`/api/incidents/${incident._id}`)
    .send({
      status: "Resolved",
      resolutionNotes: "Service restored successfully.",
    });

  assert.equal(resolved.status, 200);

  const response = await request(app)
    .get("/api/incidents?active=true");

  assert.equal(response.status, 200);
  assert.equal(response.body.data.length, 1);
  assert.equal(response.body.data[0].status, "Open");
});

// TEST 17: Invalid filter

test("GET rejects invalid active filter", async () => {
  const response = await request(app)
    .get("/api/incidents?active=invalid");

  assert.equal(response.status, 400);
});

// TEST 18: Dashboard statistics

test("GET dashboard returns correct incident statistics", async () => {
  await createTestIncident();

  const incident = await createTestIncident({
    title: "Resolved Network Issue",
    category: "Network",
    severity: "Medium",
  });

  const resolved = await request(app)
    .patch(`/api/incidents/${incident._id}`)
    .send({
      status: "Resolved",
      resolutionNotes: "Network connectivity restored.",
    });

  assert.equal(resolved.status, 200);

  const response = await request(app)
    .get("/api/dashboard/stats");

  assert.equal(response.status, 200);

  const stats = response.body.data;

  assert.equal(stats.totalIncidents, 2);
  assert.equal(stats.activeIncidents, 1);
  assert.equal(stats.criticalActiveIncidents, 1);
  assert.equal(stats.resolvedIncidents, 1);

  assert.ok(
    typeof stats.meanResolutionTimeMinutes === "number"
  );
});

// TEST 19: Delete incident

test("DELETE removes incident from database", async () => {
  const incident = await createTestIncident();

  const response = await request(app)
    .delete(`/api/incidents/${incident._id}`);

  assert.equal(response.status, 200);

  const stored = await Incident.findById(incident._id);

  assert.equal(stored, null);
});

// TEST 20: Unknown endpoint

test("Unknown API endpoint returns 404", async () => {
  const response = await request(app)
    .get("/api/unknown-endpoint");

  assert.equal(response.status, 404);
});