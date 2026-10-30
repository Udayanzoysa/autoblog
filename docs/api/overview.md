# API Overview

## Status

Designed — not implemented.

## Base URL

| Environment | URL |
|---|---|
| Development | `http://localhost:3001/api/v1` |
| Production | `https://api.autoblog.example.com/api/v1` |

## Authentication

Admin endpoints require:

```http
Authorization: Bearer <jwt_token>
```

## Route Groups

| Group | Prefix | Auth | Doc |
|---|---|---|---|
| Public | `/api/v1/posts`, `/categories`, `/search`, `/ads` | None | [public-api.md](./public-api.md) |
| Auth | `/api/v1/auth` | Mixed | [authentication-api.md](./authentication-api.md) |
| Admin | `/api/v1/admin/*` | JWT | [admin-api.md](./admin-api.md) |
| Health | `/api/v1/health` | None | — |

## Response Format

### Success

```json
{
  "data": { ... },
  "meta": { "total": 100, "page": 1, "limit": 10 }
}
```

### Error

```json
{
  "statusCode": 400,
  "error": "VALIDATION_ERROR",
  "message": "Validation failed",
  "details": []
}
```

See [error-codes.md](./error-codes.md).

## Pagination

List endpoints support:

| Param | Default | Max |
|---|---|---|
| page | 1 | — |
| limit | 10 | 50 |

## Module → Endpoint Map

| Module | Public Endpoints | Admin Endpoints |
|---|---|---|
| Blog Posts | GET /posts, GET /posts/:slug | CRUD /admin/posts |
| Categories | GET /categories, GET /categories/:slug/posts | CRUD /admin/categories |
| Search | GET /search | — |
| Advertisements | GET /ads/:slot | CRUD /admin/ads |
| Media | GET /uploads/* | CRUD /admin/media |
| Users | — | CRUD /admin/users |
| Backup | — | POST/GET /admin/backup |
| Auth | POST /auth/login | GET /auth/me, POST /auth/logout |

## Related Documents

- [authentication-api.md](./authentication-api.md)
- [public-api.md](./public-api.md)
- [admin-api.md](./admin-api.md)
- [error-codes.md](./error-codes.md)
