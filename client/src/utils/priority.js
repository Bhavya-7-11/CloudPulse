const severityScores = {
  Critical: 100,
  High: 70,
  Medium: 40,
  Low: 10,
};

export function calculatePriority(
  incident,
  now = Date.now()
) {
  if (incident.status === "Resolved") {
    return {
      score: 0,
      level: "Resolved",
      reasons: ["Incident has been resolved"],
    };
  }

  let score = severityScores[incident.severity] || 0;

  const reasons = [
    `${incident.severity} severity`,
  ];

  if (incident.status === "Open") {
    score += 20;
    reasons.push("Awaiting investigation");
  } else if (incident.status === "Investigating") {
    score += 10;
    reasons.push("Investigation in progress");
  }

  if (!incident.assignedTo?.trim()) {
    score += 15;
    reasons.push("No assigned owner");
  }

  const ageHours =
    (now - new Date(incident.createdAt).getTime()) /
    3600000;

  if (ageHours >= 24) {
    score += 20;
    reasons.push("Unresolved for over 24 hours");
  } else if (ageHours >= 6) {
    score += 10;
    reasons.push("Unresolved for over 6 hours");
  }

  let level = "Routine";

  if (score >= 100) {
    level = "Urgent";
  } else if (score >= 70) {
    level = "Elevated";
  }

  return {
    score,
    level,
    reasons,
  };
}