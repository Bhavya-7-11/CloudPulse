# CloudPulse Testing Documentation

## Testing Strategy

CloudPulse uses a combination of API integration testing,
unit testing, static analysis and manual browser verification.

## Testing Tools

- Node.js Test Runner
- Supertest
- Node.js Assert
- MongoDB
- ESLint

## Automated Test Coverage

| Test Suite | Test Cases |
|---|---:|
| Backend API integration | 20 |
| Priority calculation unit tests | 5 |
| Total | 25 |

## Backend Test Execution

```bash
cd server
npm test
```

The tests connect to an isolated temporary MongoDB
database and do not modify development incident records.

## Frontend Test Execution

```bash
cd client
npm test
```

## Static Analysis

```bash
cd client
npm run lint
```

Result: Passed with zero errors and zero warnings.

## Manual Verification Checklist

- [ ] Dashboard analytics
- [ ] API health indicator
- [ ] Incident creation
- [ ] Incident editing
- [ ] Incident resolution
- [ ] Incident reopening
- [ ] Incident deletion
- [ ] Search and filtering
- [ ] Pagination
- [ ] Activity timeline
- [ ] Priority assessment
- [ ] Persistence after browser refresh

## Limitations

Automated tests focus on REST API behaviour and
priority scoring logic.

Automated browser testing, load testing and
production security testing are outside the current
assessment scope.