# CloudPulse — Incident Model Schema Review

> **Date:** 2025-01-06  
> **Repository:** CloudPulse (`server/`)  
> **Status:** Proposal only — no source files modified yet.

---

## 1. Overview

This document proposes the Mongoose model for an **Incident** record in the CloudPulse backend. It covers data types, required fields, validation, indexes, embedded timeline, and handling of `resolvedAt` during resolution/reopening. All requirements from the user request are addressed.

---

## 2. Field-by-Field Specification

| Field | Type | Required? | Default | Trim / Max |
|-------|------|-----------|---------|------------|
| `title` | String | Yes | — | min 3, max 200 chars |
| `description` | String | Yes | — | min 10, max 5000 chars |
| `service` | String | Yes | — | min 1 char |
| `category` | String (enum) | Yes | — | enum: Compute, Database, Network, Storage, Application, Other |
| `severity` | String (enum) | Yes | "Medium" | Low, Medium, High, Critical |
| `status` | String (enum) | Yes | "Open" | Open, Investigating, Resolved |
| `assignedTo` | String | No (defaults null) | null | max 100 chars |
| `resolutionNotes` | String | No (defaults null) | null | max 3000 chars |
| `createdAt` | Date (auto) | Auto via timestamps | — | created by mongoose.timestamp |
| `updatedAt` | Date (auto) | Auto via timestamps | — | updated by mongoose.timestamp |
| `resolvedAt` | Date | No (nullable) | null | set when status → Resolved; cleared when reopened |
| `timeline` | Array of objects (embedded subdocuments) | No (default empty array) | [] | max 50 entries per document |

### Timeline Entry Structure (each element)

```json
{
  "status": "Open|Investigating|Resolved",
  "note": "string (optional)",
  "updatedBy": "string (author name)"
}
```

---

## 3. Data Types

- **Strings**: trimmed, validated against enums where applicable.
- **Dates**: native `Date` objects; `resolvedAt` is nullable.
- **Arrays**: `timeline` is an embedded array of lightweight documents (no separate collection).
- **Booleans / numbers**: none needed beyond defaults.

---

## 4. Required Fields & Defaults

- **`title`, `description`, `service`, `category`, `severity`, `status`**: all required at creation time.
- **`assignedTo`**: optional; defaults to `null`.
- **`resolutionNotes`**: optional; defaults to `null`.
- **`resolvedAt`**: defaults to `null`; populated automatically by middleware when status changes to `Resolved`. Cleared when status moves away from `Resolved` (reopen scenario).

---

## 5. Validation Rules

### Enums (database-level enforcement)

- `category`: one of `["Compute", "Database", "Network", "Storage", "Application", "Other"]`
- `severity`: one of `["Low", "Medium", "High", "Critical"]`
- `status`: one of `["Open", "Investigating", "Resolved"]`

### Length constraints

- `title`: min 3, max 200 characters.
- `description`: min 10, max 5000 characters.
- `service`: max 100 characters.
- `category`, `severity`, `status`, `assignedTo`: max 100 characters.
- `resolutionNotes`: max 3000 characters.
- Each timeline entry: `status` + `note` (max 1000), `updatedBy` (max 100); total timeline entries ≤ 50.

### Defaults

- `severity` = `"Medium"` if omitted.
- `status` = `"Open"` if omitted.
- `assignedTo` = `null` if omitted.
- `resolutionNotes` = `null` if omitted.
- `resolvedAt` = `null` initially.

---

## 6. Indexes (for query performance)

| Index | Columns | Purpose |
|-------|---------|---------|
| idx_status_severity | `{ status: 1, severity: 1 }` | Dashboard filters by status + severity |
| idx_category_status | `{ category: 1, status: 1 }` | Category-based views |
| idx_service | `{ service: 1 }` | Service lookup |
| idx_created_at_desc | `{ createdAt: -1 }` | Recent incidents list |
| idx_resolved_at | `{ resolvedAt: 1 }` | MTTR queries (time-to-resolution) |
| idx_assignee | `{ assignedTo: 1 }` | Workload distribution |

Additional virtual field:
- `mttrMs` (virtual): `resolvedAt.getTime() - createdAt.getTime()` when both exist, else `null`. Used by dashboard analytics.

---

## 7. Embedded Timeline Design

- Stored as an array under the top-level document (`timeline`).
- Each entry records the status transition, a free-text note, and who made the change (`updatedBy`).
- Prevents unbounded growth via a server-side validator limiting entries to 50.
- Frontend can render a chronological timeline by iterating over `timeline`.

---

## 8. Handling `resolvedAt` — Resolution & Reopen

### When an incident is marked **Resolved**:
1. If `resolvedAt` is `null`, set it to `new Date()` immediately.
2. The `pre('save')` hook clears `resolvedAt` whenever the status transitions *away* from `Resolved` (i.e., reopened, updated to another status). This ensures MTTR recalculates on next resolve.

### When an incident is **Reopened** (status changes from `Resolved` back to e.g. `Open`):
1. Middleware sets `resolvedAt = null`.
2. Next time `status` becomes `Resolved`, `resolvedAt` gets populated again.

### Edge Cases Addressed
- **Concurrent updates**: For simplicity within 72-hour scope, optimistic locking is deferred. Future work could add `versionKey: true` and handle `VersionError`.
- **Mass assignment**: The `validate` rule caps timeline length; frontend must append rather than overwrite.
- **Missing fields on update**: Since `required` flags apply per-field, partial updates that omit required fields will be rejected by Mongoose unless you explicitly allow them.

---

## 9. Integration Notes

- File location: `server/src/models/Incident.js` (create new directory `models`).
- Import in routes/controllers: `import Incident from "../models/Incident.js";`
- Timeline population: call `incident.timeline.push({...})` inside the service layer when status changes.
- Request-body validation: mirror these rules using Joi/Zod before hitting the model.
- Express health check already exists at `/api/health`; extend later once controllers/routes are added.

---

## 10. Summary

This proposal defines a clean, enforceable Mongoose schema for CloudPulse incidents, covering all six required fields plus supporting metadata. Key strengths:

- **Data integrity** via enums and length limits.
- **Automatic lifecycle tracking** through `createdAt`, `updatedAt`, and smart `resolvedAt` management.
- **Embedded timeline** avoids extra collections while keeping history atomic.
- **Targeted indexes** enable fast filtering for dashboards and MTTR analytics.
- **Modular separation** fits your existing `src/{config,controllers,models,routes,services,middleware,validators}` layout.

No source files have been modified. This document is ready for review and subsequent implementation.
