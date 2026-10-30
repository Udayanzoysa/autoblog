# Testing Guide

## Status

Planned — no tests exist yet.

## Test Strategy

| Layer | Tool | Focus |
|---|---|---|
| Backend unit | Jest | Services, validation, business rules |
| Backend e2e | Jest + Supertest | API endpoints, auth flows |
| Frontend | Jest + React Testing Library | Components (optional Phase 1) |
| E2E | Playwright (optional) | Critical user flows |

## Critical Paths to Test

1. Admin login (valid/invalid credentials)
2. Blog post CRUD
3. Publish/unpublish visibility rules (BR-001)
4. Slug uniqueness (BR-003)
5. Category assignment on publish (BR-002)
6. Media upload validation
7. Public endpoints return only published posts
8. Admin endpoints reject unauthenticated requests
9. Backup endpoint requires Super Admin role

## Running Tests (Planned)

```bash
# Backend unit tests
cd apps/api && npm test

# Backend e2e tests
cd apps/api && npm run test:e2e

# Frontend tests
cd apps/web && npm test
```

## Related Documents

- [../requirements/acceptance-criteria.md](../requirements/acceptance-criteria.md)
- [coding-standards.md](./coding-standards.md)
