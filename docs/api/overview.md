# REST API Reference

Use `http://localhost:3001/api/v1` by default. The production Compose configuration serves the API under `/api/v1` on the public site origin. The paths below are relative to that prefix.

## Public endpoints

| Method and path | Purpose |
| --- | --- |
| `GET /health` | API and database status |
| `GET /posts` · `GET /posts/:slug` | List published posts or fetch an article |
| `GET /categories` · `GET /categories/:slug` | List categories or fetch category details |
| `GET /categories/:slug/posts` | List published posts in a category |
| `GET /settings` | Public branding, theme, sidebar, and SEO settings |
| `GET /redirects?entityType=POST&slug=old-slug` | Look up a replacement slug by `POST` or `CATEGORY` |

Local media files are served under `/uploads/*` on the API origin, outside `/api/v1`. Health reports `status`, `database`, and `timestamp`. Check `status: ok` and `database: connected` in the body for readiness, since the route also returns HTTP 200 when the database check reports a degraded state. [Health controller](../../apps/api/src/health/health.controller.ts)

## Authentication and admin endpoints

Send `Authorization: Bearer <token>` on protected requests. Login is limited to five requests per minute per IP when rate limiting applies. Logout acknowledges the request, then the browser clears its token. [Auth controller](../../apps/api/src/auth/auth.controller.ts)

| Method and path | Access |
| --- | --- |
| `POST /auth/login` | Public |
| `GET /auth/me` · `POST /auth/logout` | Active staff |
| `GET`, `POST /admin/posts` · `GET`, `PUT`, `DELETE /admin/posts/:id` | Active staff |
| `PATCH /admin/posts/:id/publish` · `PATCH /admin/posts/:id/unpublish` | Active staff |
| `GET`, `POST /admin/categories` · `GET`, `PUT`, `DELETE /admin/categories/:id` | Active staff |
| `GET`, `POST /admin/media` · `GET`, `DELETE /admin/media/:id` | Active staff |
| `GET`, `POST /admin/users` · `GET`, `PUT`, `DELETE /admin/users/:id` | Super Admin |
| `GET`, `PUT /admin/settings` | Super Admin |

`POST /admin/media` takes a multipart form field named `file`. For request fields and validation, follow the controller and DTO in each [API module](../../apps/api/src/).

## Response shapes

Most resource responses are wrapped in `data`. Paginated lists also return `meta` with `total`, `page`, `limit`, and `totalPages`. These endpoints accept `page` (default 1) and `limit` (default 10, max 50). Deletions return 204. Errors contain `statusCode`, `error`, `message`, and optional `details`. [Pagination DTO](../../apps/api/src/common/dto/pagination-query.dto.ts) · [Exception filter](../../apps/api/src/common/filters/http-exception.filter.ts)
