# Server Deployment Guide (Docker)

## Status

**Live** — deployed with Docker Compose to `77.216.165.57`.

| Item | Value |
|---|---|
| Public site | http://77.216.165.57 |
| Admin panel | http://77.216.165.57/admin |
| API | http://77.216.165.57/api/v1 (health: `/api/v1/health`) |
| Server | Ubuntu 24.04, Docker 29, Compose v5 |
| App directory | `/opt/autoblog` |
| Secrets | `/opt/autoblog/deploy/.env` (server only, `chmod 600`) |

## Architecture

```mermaid
flowchart LR
  U["Browser"] -->|":80 / :443"| C["autoblog-caddy"]
  C -->|"/api/*, /uploads/*"| A["autoblog-api (NestJS :3001)"]
  C -->|"everything else"| W["autoblog-web (Next.js :3000)"]
  W -->|"SSR via http://api:3001"| A
  A --> P[("autoblog-postgres :5432")]
  A --- S[("storage_data volume")]
```

- All containers sit on the private `autoblog_internal` network. Only Caddy publishes ports (80/443).
- PostgreSQL is **not** exposed to the host or internet.
- The server also runs an unrelated stack (`kadaima-*`, ports 127.0.0.1:4001 / 5433). AutoBlog uses separate container names, network, and volumes and does not touch it.

### Files

| File | Purpose |
|---|---|
| [apps/api/Dockerfile](../../apps/api/Dockerfile) | NestJS + Prisma image. Runs `prisma migrate deploy` on every start. |
| [apps/web/Dockerfile](../../apps/web/Dockerfile) | Next.js standalone image. `NEXT_PUBLIC_*` are build args. |
| [deploy/docker-compose.prod.yml](../../deploy/docker-compose.prod.yml) | Production stack (postgres, api, web, caddy). |
| [deploy/Caddyfile](../../deploy/Caddyfile) | Reverse proxy routing + optional automatic HTTPS. |
| [deploy/.env.example](../../deploy/.env.example) | Template for `deploy/.env` on the server. |
| [scripts/deploy.ps1](../../scripts/deploy.ps1) | One-command deploy from a Windows dev machine. |
| [.dockerignore](../../.dockerignore) | Keeps secrets, node_modules, storage out of build context. |

### Production-related code changes

- `apps/api/src/main.ts` — honours `TRUST_PROXY` so rate limiting sees the real client IP behind Caddy.
- `apps/api/src/app.module.ts` — `THROTTLE_SKIP_PRIVATE_IPS=true` exempts internal SSR calls (web → api on the Docker network) from the 100 req/min throttle; public traffic is still limited per client.
- `apps/web/src/lib/api-client.ts`, `middleware.ts` — server-side code uses `API_INTERNAL_URL` (`http://api:3001/api/v1`); browsers use `NEXT_PUBLIC_API_URL`.
- `apps/web/next.config.ts` — `output: "standalone"`.

## Server Prerequisites (one-time)

Already done on `77.216.165.57`; repeat for a new server.

```bash
# Docker Engine + Compose plugin
curl -fsSL https://get.docker.com | sh

# Firewall: SSH + HTTP/HTTPS only
ufw allow OpenSSH && ufw allow 80/tcp && ufw allow 443/tcp && ufw enable
```

SSH key access from your machine: `ssh root@77.216.165.57` must work without a password prompt.

## First Deploy

1. **Create secrets on the server** (generated on the server, never committed):

   ```bash
   ssh root@77.216.165.57
   mkdir -p /opt/autoblog/deploy && cd /opt/autoblog/deploy
   umask 077
   cat > .env <<EOF
   PUBLIC_URL=http://77.216.165.57
   SITE_ADDRESS=:80
   POSTGRES_USER=autoblog
   POSTGRES_PASSWORD=$(openssl rand -hex 24)
   POSTGRES_DB=autoblog
   JWT_SECRET=$(openssl rand -hex 48)
   JWT_EXPIRES_IN=24h
   ADMIN_EMAIL=admin@autoblog.local
   ADMIN_PASSWORD=<choose-a-strong-password>
   ADMIN_NAME=Super Admin
   MAX_UPLOAD_SIZE_MB=10
   EOF
   ```

2. **Deploy and seed** from the repo root on your machine (PowerShell):

   ```powershell
   ./scripts/deploy.ps1 -Seed
   ```

   The script packages the working tree (excluding `node_modules`, `.git`, `.env`, `storage`), uploads it to `/opt/autoblog`, runs `docker compose up -d --build`, then `prisma db seed` to create the Super Admin and starter content.

3. **Log in** at http://77.216.165.57/admin with `ADMIN_EMAIL` / `ADMIN_PASSWORD`, then change the password.

> [!IMPORTANT]
> Run `-Seed` only on the first deploy. Seeding again may duplicate or overwrite starter content.

## Updating (every release)

```powershell
./scripts/deploy.ps1
```

Migrations run automatically when the `api` container starts. Data in Docker volumes (database, uploads, backups) is preserved; `deploy/.env` is preserved.

Manual equivalent on the server:

```bash
cd /opt/autoblog
docker compose -f deploy/docker-compose.prod.yml --env-file deploy/.env up -d --build
```

## Adding a Domain + HTTPS

1. Point a DNS `A` record (e.g. `blog.example.com`) to `77.216.165.57`.
2. Edit `/opt/autoblog/deploy/.env`:

   ```
   PUBLIC_URL=https://blog.example.com
   SITE_ADDRESS=blog.example.com
   ```

3. Redeploy (`./scripts/deploy.ps1`). The web image must be rebuilt because `PUBLIC_URL` is baked into the frontend. Caddy obtains and renews the Let's Encrypt certificate automatically.

## Operations Cheat Sheet

Run on the server from `/opt/autoblog`; alias for brevity:

```bash
alias dc='docker compose -f deploy/docker-compose.prod.yml --env-file deploy/.env'
```

| Task | Command |
|---|---|
| Status | `dc ps` |
| Logs (all / one) | `dc logs -f --tail=100` / `dc logs -f api` |
| Restart a service | `dc restart web` |
| Stop / start stack | `dc down` / `dc up -d` |
| Health check | `curl -s http://localhost/api/v1/health` |
| Run migrations manually | `dc exec api npx prisma migrate deploy` |
| DB shell | `dc exec postgres psql -U autoblog autoblog` |
| Disk usage | `docker system df` |

### Backups

```bash
# Database dump
dc exec -T postgres pg_dump -U autoblog -Fc autoblog > /root/autoblog-$(date +%F).dump

# Uploaded media
docker run --rm -v autoblog_storage_data:/data -v /root:/out alpine \
  tar czf /out/autoblog-storage-$(date +%F).tgz -C /data .
```

Restore:

```bash
dc exec -T postgres pg_restore -U autoblog -d autoblog --clean --if-exists < /root/autoblog-YYYY-MM-DD.dump
```

Suggested cron (`crontab -e`) for nightly DB dumps kept 14 days:

```
0 3 * * * cd /opt/autoblog && docker compose -f deploy/docker-compose.prod.yml --env-file deploy/.env exec -T postgres pg_dump -U autoblog -Fc autoblog > /root/backups/autoblog-$(date +\%F).dump && find /root/backups -name 'autoblog-*.dump' -mtime +14 -delete
```

(`mkdir -p /root/backups` first.)

## Troubleshooting

| Symptom | Check |
|---|---|
| 502 from Caddy | `dc ps` — is `api`/`web` healthy? `dc logs api` |
| API restarting | Usually DB credentials or a failed migration: `dc logs api` |
| Images broken | `STORAGE_PUBLIC_URL` must equal `PUBLIC_URL/uploads`; rebuild web after changing `PUBLIC_URL` |
| CORS errors in admin | `CORS_ORIGIN` comes from `PUBLIC_URL` — must exactly match the browser origin |
| Port 80 in use | `ss -tlnp | grep :80` — another web server is bound |
| Out of disk | `docker image prune -af` and `docker builder prune -af` |
| Retrieve admin password | `grep ADMIN_PASSWORD /opt/autoblog/deploy/.env` (server) |

### Lessons learned during the first deploy

- `.gitignore` used to contain `storage/`, which also ignored the **source** folder `apps/api/src/storage/`. It is now anchored (`/storage/`). Commit `apps/api/src/storage/` — it was never pushed to GitHub before.
- `nest build` emits to `apps/api/dist/src/main.js` (because `prisma.config.ts` is in the compile scope), so `start:prod` is `node dist/src/main`.
- `deploy.ps1` copies files to a staging folder before `tar`, because Windows `tar -T` treats route folders like `[slug]` as glob patterns and silently drops them.
- When running remote commands from PowerShell 5.1, pipe a script into `ssh host "tr -d '\r' | bash -s"`; inline double quotes get stripped.

## Security Notes

- `deploy/.env` holds all secrets; it is never in git or in the Docker build context.
- Change the seeded admin password after first login.
- Use a domain + HTTPS before handling real users — JWTs travel in plain text over HTTP.
- Treat database dumps as highly sensitive.

## Related Documents

- [deployment.md](./deployment.md)
- [backup-and-restore.md](./backup-and-restore.md)
- [monitoring.md](./monitoring.md)
- [../development/environment-variables.md](../development/environment-variables.md)
