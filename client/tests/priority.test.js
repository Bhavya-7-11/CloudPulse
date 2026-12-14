import { test } from "node:test";
import assert from "node:assert/strict";

import { calculatePriority } from "../src/utils/priority.js";

const now = Date.parse("2026-12-14T06:00:00Z");
const HOUR = 3600000;

test("Critical unassigned incident older than 24 hours is urgent", () => {
  const result = calculatePriority(
    {
      severity: "Critical",
      status: "Open",
      assignedTo: "",
      createdAt: new Date(now - 26 * HOUR),
    },
    now
  );

  assert.equal(result.score, 155);
  assert.equal(result.level, "Urgent");
});

test("Resolved incident receives zero priority", () => {
  const result = calculatePriority(
    {
      severity: "Critical",
      status: "Resolved",
      assignedTo: "",
      createdAt: new Date(now - 48 * HOUR),
    },
    now
  );

  assert.equal(result.score, 0);
  assert.equal(result.level, "Resolved");
});

test("Recent assigned low severity incident is routine", () => {
  const result = calculatePriority(
    {
      severity: "Low",
      status: "Open",
      assignedTo: "Engineering",
      createdAt: new Date(now - HOUR),
    },
    now
  );

  assert.equal(result.score, 30);
  assert.equal(result.level, "Routine");
});

test("High severity investigating incident is elevated", () => {
  const result = calculatePriority(
    {
      severity: "High",
      status: "Investigating",
      assignedTo: "Engineering",
      createdAt: new Date(now - HOUR),
    },
    now
  );

  assert.equal(result.score, 80);
  assert.equal(result.level, "Elevated");
});

test("Priority increases at the six-hour threshold", () => {
  const incident = {
    severity: "Medium",
    status: "Open",
    assignedTo: "Engineering",
    createdAt: new Date(now - 6 * HOUR),
  };

  const result = calculatePriority(incident, now);

  assert.equal(result.score, 70);
  assert.equal(result.level, "Elevated");
});