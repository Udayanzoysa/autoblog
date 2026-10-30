# Non-Functional Requirements

> Extracted from [SRS.md](../SRS.md) Section 9.

## Performance

| ID | Requirement |
|---|---|
| NFR-PERF-001 | Public pages: FCP within 2 seconds on broadband |
| NFR-PERF-002 | Search/listing API: < 1 second under normal load |
| NFR-PERF-003 | Next.js caching (SSG, ISR, SSR cache headers) |
| NFR-PERF-004 | Database indexes on slug, status, publishedAt |
| NFR-PERF-005 | Media served with cache-friendly headers |

## Availability

| ID | Requirement |
|---|---|
| NFR-AVL-001 | 99.5% monthly uptime target (production) |
| NFR-AVL-002 | Health-check endpoints for API and DB |
| NFR-AVL-003 | Ad slot failure must not block article reading |

## Security

| ID | Requirement |
|---|---|
| NFR-SEC-001 | HTTPS in production |
| NFR-SEC-002 | bcrypt password hashing |
| NFR-SEC-003 | JWT secrets in environment variables |
| NFR-SEC-004 | CORS restricted to frontend origin |
| NFR-SEC-005 | Rate limiting on login and backup |
| NFR-SEC-006 | XSS protection (encoding, CSP recommended) |
| NFR-SEC-007 | SQL injection protection via ORM |
| NFR-SEC-008 | Upload validation and safe storage paths |
| NFR-SEC-009 | Admin routes noindex |
| NFR-SEC-010 | No internal errors exposed to public |

## Usability

| ID | Requirement |
|---|---|
| NFR-USA-001 | Comfortable reading typography and line length |
| NFR-USA-002 | Max 3 clicks to any article from homepage |
| NFR-USA-003 | Clear form validation messages |
| NFR-USA-004 | Confirmation before destructive admin actions |

## Maintainability

| ID | Requirement |
|---|---|
| NFR-MNT-001 | Modular monorepo architecture |
| NFR-MNT-002 | Business logic in services, not controllers |
| NFR-MNT-003 | Storage adapter pattern for S3 readiness |
| NFR-MNT-004 | Automated tests for critical paths |
| NFR-MNT-005 | Database migrations version-controlled |

## Scalability

| ID | Requirement |
|---|---|
| NFR-SCL-001 | Stateless JWT auth for horizontal scaling |
| NFR-SCL-002 | S3 migration without API contract changes |
| NFR-SCL-003 | Read replica support without schema redesign |

## Compatibility

| ID | Requirement |
|---|---|
| NFR-COM-001 | Chrome, Edge, Firefox, Safari (current versions) |
| NFR-COM-002 | Admin portal on desktop and tablet |
