# CloudPulse

### Cloud Incident Management & Operations Dashboard

CloudPulse is a full-stack MERN application designed to help
cloud operations and engineering teams report, track, prioritize,
investigate and resolve infrastructure incidents through a
centralized dashboard.

![React](https://img.shields.io/badge/React-Frontend-61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-Runtime-339933)
![Express](https://img.shields.io/badge/Express-Backend-000000)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4)

Developed as part of the Software Developer Internship
assessment for Frigga Cloud.

---

## Problem Statement

Cloud infrastructure incidents are often managed through
disconnected communication channels, spreadsheets and
manual tracking processes.

These approaches can make it difficult to identify critical
incidents, understand operational impact, track ownership
and measure incident resolution performance.

CloudPulse addresses this problem by providing a centralized
incident management platform with operational analytics,
structured incident workflows and explainable rule-based
prioritization.

---

## Key Features

### Operations Dashboard

- Total, active, critical and resolved incident metrics.
- Mean incident resolution time.
- Incident distribution by severity, status and category.
- Critical incident alerts.
- Recent incident overview.
- Backend and database health monitoring.

### Incident Management

- Create, retrieve, update and delete incidents.
- Assign incidents to engineering teams.
- Search by incident title, description or affected service.
- Filter by severity, category and status.
- Active-only incident filtering.
- Server-side pagination.
- Incident activity timeline.
- Resolution notes and timestamps.

### Incident Lifecycle

Incidents support three primary states:

- Open
- Investigating
- Resolved

Resolution requires meaningful resolution notes.
Resolved incidents can be reopened when necessary.

The application automatically records status changes
and manages resolution timestamps.

### Smart Incident Prioritization

CloudPulse uses a transparent rule-based scoring algorithm
to assist engineers in identifying incidents that require
immediate attention.

The algorithm considers:

- Incident severity.
- Current incident status.
- Assignment status.
- Time elapsed since incident creation.

The resulting priority assessment includes a numerical
score, urgency level and contributing factors.

This feature is deterministic and explainable.
It does not depend on an external AI API or paid service.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| Data Visualization | Recharts |
| Icons | Lucide React |
| HTTP Client | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Validation | Zod |
| API Testing | Supertest |
| Test Runner | Node.js Test Runner |
| Code Quality | ESLint |
| AI Development Assistant | Code0 |
| Version Control | Git and GitHub |

---

## System Architecture

```mermaid
flowchart TD
    U[Cloud Operations User] --> F[React Frontend]
    F --> A[Axios API Client]
    A --> R[Express REST API]
    R --> V[Validation Middleware]
    V --> C[Controllers]
    C --> S[Service Layer]
    S --> M[Mongoose Models]
    M --> D[(MongoDB)]
    R --> E[Centralized Error Handler]
    F --> P[Rule-Based Priority Engine]
```

The application follows a layered architecture that
separates presentation, API routing, validation,
business logic and database operations.

### Design Decisions

- React components are separated from API integration.
- Controllers handle HTTP requests and responses.
- Services contain business logic.
- Mongoose models define database structure.
- Zod validates incoming request payloads.
- Centralized middleware handles application errors.
- Dashboard statistics are calculated using MongoDB
  aggregation pipelines.
- Priority scores are derived dynamically rather than
  stored as potentially outdated database values.

---

## Project Structure

```text
CloudPulse/
├── client/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── tests/
│   ├── .env.example
│   └── package.json
├── server/
│   ├── scripts/
│   │   └── seed.js
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   └── app.js
│   ├── tests/
│   ├── .env.example
│   ├── index.js
│   └── package.json
├── docs/
│   ├── screenshots/
│   ├── code0-development-log.md
│   ├── incident-schema-review.md
│   ├── backend-code-review.md
│   ├── frontend-code-review.md
│   └── testing.md
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js 22.12+ or a compatible newer release.
- npm.
- MongoDB Community Server.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/Bhavya-7-11/CloudPulse.git
cd CloudPulse
```

### 2. Configure the Backend

```bash
cd server
npm ci
cp .env.example .env
```

Backend environment variables:

```env
PORT=5000
HOST=127.0.0.1
MONGODB_URI=mongodb://127.0.0.1:27017/cloudpulse
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### 3. Start MongoDB

Ensure a local MongoDB instance is running.

For macOS installations using Homebrew:

```bash
brew services start mongodb-community@8.0
```

Verify the connection:

```bash
mongosh --eval 'db.runCommand({ping:1})'
```

### 4. Populate Demo Data

From the server directory:

```bash
npm run seed
```

The seed script creates fictional cloud infrastructure
incidents covering multiple severities, categories,
statuses and engineering teams.

Existing records are preserved. Demo incidents are
explicitly labelled.

### 5. Start the Backend

```bash
npm run dev
```

Backend API:

```text
http://127.0.0.1:5000/api
```

### 6. Configure the Frontend

Open another terminal:

```bash
cd CloudPulse/client
npm ci
cp .env.example .env
```

Frontend environment variable:

```env
VITE_API_URL=http://127.0.0.1:5000/api
```

### 7. Start the Frontend

```bash
npm run dev
```

Open the application:

```text
http://localhost:5173
```

---

## REST API Documentation

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Application and database health |
| GET | /api/dashboard/stats | Operational analytics |
| GET | /api/incidents | List incidents |
| POST | /api/incidents | Create an incident |
| GET | /api/incidents/:id | Retrieve incident details |
| PATCH | /api/incidents/:id | Update an incident |
| DELETE | /api/incidents/:id | Delete an incident |

### Supported Query Parameters

| Parameter | Description |
|---|---|
| search | Search title, description or service |
| severity | Filter by severity |
| status | Filter by lifecycle status |
| category | Filter by incident category |
| active | Filter active incidents when true |
| page | Requested page number |
| limit | Number of records per page |

Example:

```http
GET /api/incidents?severity=Critical&active=true&page=1&limit=10
```

### Example Incident Creation

```json
{
  "title": "Production Database Failure",
  "description": "Production services are experiencing database connectivity issues.",
  "service": "MongoDB Production",
  "category": "Database",
  "severity": "Critical",
  "assignedTo": "Platform Engineering"
}
```

### Example Status Update

```json
{
  "status": "Resolved",
  "resolutionNotes": "Database connectivity was restored and verified."
}
```

### HTTP Status Codes

| Code | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Invalid request or validation failure |
| 404 | Resource not found |
| 409 | Concurrent document modification |
| 413 | Request payload too large |
| 500 | Internal server error |
| 503 | Database unavailable |

---

## Priority Scoring Algorithm

### Severity

| Severity | Points |
|---|---:|
| Critical | 100 |
| High | 70 |
| Medium | 40 |
| Low | 10 |

### Additional Factors

| Factor | Points |
|---|---:|
| Open | +20 |
| Investigating | +10 |
| Unassigned | +15 |
| Age of at least 6 hours but less than 24 hours | +10 |
| Age of at least 24 hours | +20 |

Resolved incidents receive a score of zero.

### Priority Classification

| Score | Classification |
|---|---|
| 100 or above | Urgent |
| 70–99 | Elevated |
| Below 70 | Routine |
| Resolved incident | Resolved |

### Example

A critical, open, unassigned incident older than 24 hours:

```text
Severity:      100
Open status:    20
Unassigned:     15
Incident age:   20
------------------
Total:         155

Priority: URGENT
```

The scoring weights are configurable application heuristics,
not a trained machine learning model.

---

## Testing

CloudPulse includes backend API integration tests and
frontend priority calculation unit tests.

### Backend Tests

```bash
cd server
npm test
```

The backend test suite covers:

- API health.
- Incident creation and persistence.
- Input validation.
- Incident retrieval.
- Status transitions.
- Resolution and reopening.
- Protected field validation.
- Search and filtering.
- Pagination.
- Dashboard statistics.
- Incident deletion.
- Invalid endpoints.

Tests use a separate temporary MongoDB database to
protect development data.

### Frontend Unit Tests

```bash
cd client
npm test
```

The frontend test suite covers priority scoring,
urgency classification and resolved incident handling.

### Static Analysis

```bash
cd client
npm run lint
```

### Production Build

```bash
npm run build
```

See [Testing Documentation](docs/testing.md) for
verification details.

---

## Code0 AI Development Workflow

Code0 was used as an AI-assisted development and
code review tool during the implementation of CloudPulse.

Four documented review activities were conducted:

1. Application architecture and technology decisions.
2. MongoDB schema and incident lifecycle review.
3. Backend API and code quality review.
4. Frontend integration and code quality review.

AI-generated recommendations were independently
evaluated against the actual implementation.

Recommendations were accepted, modified or rejected
based on technical correctness, project requirements
and implementation constraints.

Detailed documentation:

- [Code0 Development Log](docs/code0-development-log.md)
- [Schema Review](docs/incident-schema-review.md)
- [Backend Review](docs/backend-code-review.md)
- [Frontend Review](docs/frontend-code-review.md)

---

## Screenshots

### Operations Dashboard

![Dashboard](docs/screenshots/dashboard.png)

### Incident Management

![Incident Management](docs/screenshots/incident-management.png)

### Incident Details

![Incident Details](docs/screenshots/incident-details.png)

### Report Incident

![Report Incident](docs/screenshots/report-incident.png)

### Priority Assessment

![Priority Assessment](docs/screenshots/priority-assessment.png)

---

## Security and Reliability

- Strict request payload validation.
- Protected internal database fields.
- Restricted CORS configuration.
- Request body size limits.
- Centralized error handling.
- Mongoose optimistic concurrency for document saves.
- Environment variables excluded from version control.
- Separate databases for development and testing.
- Escaped search input and bounded pagination.

---

## Current Scope and Limitations

CloudPulse is a locally runnable incident management MVP.

Incident records are created manually or through the API.
The application does not currently ingest live cloud
provider telemetry.

The current implementation does not include:

- Authentication and role-based access control.
- Automated cloud infrastructure monitoring.
- External notification integrations.
- WebSocket-based real-time updates.
- Production cloud deployment.
- Machine learning-based incident prediction.

The application is intended for local demonstration and
assessment purposes, rather than public production use.

---

## Future Enhancements

- JWT authentication and role-based permissions.
- AWS, Azure and Google Cloud monitoring integrations.
- Automated incident creation from infrastructure alerts.
- Email and Slack notifications.
- Real-time dashboard updates.
- Docker-based deployment.
- AI-assisted incident summarization.
- Incident trend analysis and predictive insights.

---

## Author

Bhavya Bansal

Computer Science and Engineering Student

Developed for the Frigga Cloud Software Developer
Internship Assessment.