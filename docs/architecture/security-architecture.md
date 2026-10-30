# Security Architecture

## Status

Planned — to be implemented with first backend module.

## Authentication

| Aspect | Approach |
|---|---|
| Admin auth | Email + password → JWT |
| Password storage | bcrypt (cost factor ≥ 10) |
| Token transport | `Authorization: Bearer <token>` header |
| Token storage (frontend) | httpOnly cookie (preferred) or secure localStorage |
| Public readers | No authentication required |

## Authorization

| Route Group | Guard |
|---|---|
| `/api/v1/admin/*` | JwtAuthGuard + RolesGuard |
| `/api/v1/auth/login` | Public (rate limited) |
| `/api/v1/posts`, `/api/v1/categories`, `/api/v1/search` | Public (read-only) |

### Roles

| Role | Permissions |
|---|---|
| `SUPER_ADMIN` | Full access to all admin endpoints |
| `BLOGGER` | Create/edit own posts, upload media (Phase 1 optional) |

## Input Validation

- All API inputs validated via class-validator DTOs
- File uploads: MIME type whitelist + size limit
- Slug validation: alphanumeric + hyphens only

## Web Vulnerabilities

| Threat | Mitigation |
|---|---|
| SQL Injection | Parameterized ORM queries only |
| XSS | Output encoding; CSP headers (recommended) |
| CSRF | SameSite cookies if using cookie auth |
| Brute force | Rate limiting on `/auth/login` |
| File upload abuse | MIME validation, size limits, UUID filenames |
| Information disclosure | No stack traces in production responses |

## CORS

```typescript
// Planned
origin: process.env.CORS_ORIGIN  // e.g. http://localhost:3000
credentials: true
```

## Rate Limiting

| Endpoint | Limit |
|---|---|
| `POST /auth/login` | 5 requests / minute / IP |
| `POST /admin/backup` | 2 requests / hour / user |
| Public read endpoints | 100 requests / minute / IP |

## Secrets Management

| Secret | Storage |
|---|---|
| `JWT_SECRET` | Environment variable only |
| `DATABASE_URL` | Environment variable only |
| Database passwords | Never in git |

## Admin Portal Security

- `/admin/*` routes: `noindex` in robots.txt
- Redirect unauthenticated users to login
- Log failed login attempts
- Prevent deletion of last Super Admin account

## Backup Security

- Backup endpoint requires Super Admin JWT
- Backup files stored temporarily with auto-cleanup
- Download links authenticated or time-limited

## Related Documents

- [../modules/authentication.md](../modules/authentication.md)
- [../modules/audit-logs.md](../modules/audit-logs.md)
