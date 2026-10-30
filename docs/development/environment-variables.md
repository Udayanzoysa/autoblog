# Environment Variables

## Status

Planned — `.env.example` not created yet.

## Root / Shared

| Variable | Required | Default | Description |
|---|---|---|---|
| `NODE_ENV` | No | development | Environment mode |

## Backend (`apps/api`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `DATABASE_URL` | Yes | — | PostgreSQL connection string |
| `JWT_SECRET` | Yes | — | Secret for signing JWT tokens |
| `JWT_EXPIRES_IN` | No | 24h | Token expiration |
| `PORT` | No | 3001 | API server port |
| `CORS_ORIGIN` | Yes | http://localhost:3000 | Allowed frontend origin |
| `STORAGE_ADAPTER` | No | local | `local` or `s3` |
| `STORAGE_PATH` | Yes* | ./storage | Local upload directory (*required if local) |
| `STORAGE_PUBLIC_URL` | No | http://localhost:3001/uploads | Base URL for media |
| `MAX_UPLOAD_SIZE_MB` | No | 10 | Max upload size |
| `BACKUP_PATH` | No | ./backups | Temp backup directory |
| `ADMIN_EMAIL` | Yes | — | Initial Super Admin email (seed) |
| `ADMIN_PASSWORD` | Yes | — | Initial Super Admin password (seed) |

## Frontend (`apps/web`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes | http://localhost:3001/api/v1 | Backend API base URL |
| `NEXT_PUBLIC_SITE_URL` | No | http://localhost:3000 | Public site URL (for SEO/sitemap) |

## Phase 2 Variables (Not Used Yet)

| Variable | Description |
|---|---|
| `AWS_S3_BUCKET` | S3 bucket name |
| `AWS_REGION` | AWS region |
| `AWS_ACCESS_KEY_ID` | AWS credentials |
| `AWS_SECRET_ACCESS_KEY` | AWS credentials |
| `REDIS_URL` | Redis for BullMQ |
| `OPENAI_API_KEY` | OpenAI for AI posting |
| `GEMINI_API_KEY` | Gemini alternative |

## Security Rules

- Never commit `.env` files to git
- Never expose `JWT_SECRET` or DB credentials to frontend
- Use strong random values for `JWT_SECRET` in production

## Related Documents

- [local-setup.md](./local-setup.md)
- [../architecture/security-architecture.md](../architecture/security-architecture.md)
