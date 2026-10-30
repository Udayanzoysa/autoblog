# Deployment Architecture

## Status

Planned — not configured.

## Recommended Production Stack

```mermaid
flowchart LR
    User --> RP[Reverse Proxy Nginx/Caddy]
    RP --> Web[Next.js apps/web]
    RP --> API[NestJS apps/api]
    API --> PG[(PostgreSQL)]
    API --> FS[Local Storage Volume]
```

## Components

| Component | Deployment |
|---|---|
| Next.js frontend | Docker container or Vercel/Node server |
| NestJS API | Docker container |
| PostgreSQL | Managed DB or Docker with persistent volume |
| Media storage | Persistent volume mounted to API container |
| Reverse proxy | Nginx or Caddy with TLS |

## Docker Compose (Development)

Planned services:

```yaml
services:
  postgres:
    image: postgres:16
    ports: ["5432:5432"]
    volumes: [postgres_data:/var/lib/postgresql/data]
  # api and web added after scaffolding
```

## Environment Separation

| Environment | Purpose |
|---|---|
| `development` | Local with hot reload |
| `staging` | Pre-production testing |
| `production` | Live site |

## CI/CD (Recommended)

1. Lint + type check
2. Run tests
3. Build Docker images
4. Deploy to staging
5. Manual promote to production

## Related Documents

- [../development/local-setup.md](../development/local-setup.md)
- [../operations/deployment.md](../operations/deployment.md)
- [../operations/backup-and-restore.md](../operations/backup-and-restore.md)
