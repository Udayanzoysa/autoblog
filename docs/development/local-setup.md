# Local Development Setup

## Status

Fully working. The database is running, migrations are applied, seed data is loaded, and the login flow is verified end to end.

## Prerequisites

- Node.js 20+
- Git
- Docker Desktop *(optional — not used by the default setup)*

## Why Not Docker

Docker Desktop on Windows Home editions requires the WSL 2 backend, because Hyper-V is unavailable there. On a machine without WSL installed, `docker compose up` fails with:

```text
Error response from daemon: Docker Desktop is unable to start
```

Rather than require an administrator install and a reboot, the default local database is a **portable PostgreSQL 16** instance in `.postgres/`. It runs entirely from the user profile, needs no elevation, and is gitignored.

`docker-compose.yml` is still maintained for anyone on a Docker-capable machine — use `npm run db:up:docker`.

## Port 5433, Not 5432

Port 5432 is reserved at the system level on the primary development machine and refuses to bind:

```text
could not bind IPv4 address "127.0.0.1": Permission denied
```

Nothing is listening on it and `netsh` shows no exclusion range, so the reservation is invisible without elevation. The portable instance uses **5433** to sidestep it. If 5432 is free on your machine, change `port` in `.postgres/data/postgresql.conf` and the `DATABASE_URL` in `apps/api/.env` to match.

## First-Time Setup

```bash
# 1. Copy environment files
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env

# 2. Install dependencies
npm install

# 3. Download PostgreSQL, initialize the data directory, create the database
node scripts/pg.mjs setup

# 4. Apply migrations
npm run db:migrate

# 5. Seed the Super Admin and default categories
npm run db:seed

# 6. Start the API (terminal 1)
npm run dev:api

# 7. Start the web app (terminal 2)
npm run dev:web
```

Step 3 downloads roughly 300 MB and takes a few minutes. It only runs once.

## Daily Use

```bash
npm run db:up      # Start the database
npm run dev:api    # Terminal 1
npm run dev:web    # Terminal 2
npm run db:down    # Stop the database when finished
```

## URLs

| Service | URL |
|---|---|
| Public site | http://localhost:3000 |
| Admin portal | http://localhost:3000/admin |
| Admin login | http://localhost:3000/admin/login |
| API | http://localhost:3001/api/v1 |
| Health check | http://localhost:3001/api/v1/health |
| PostgreSQL | 127.0.0.1:5433 |

## First Login

Use the credentials from `apps/api/.env`:

```env
ADMIN_EMAIL=admin@autoblog.local
ADMIN_PASSWORD=ChangeMe123!
```

Six failed attempts within a minute triggers a `429` — this is the BR-009 rate limit working as intended. Wait a minute and retry.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `could not bind IPv4 address ... Permission denied` | The configured port is reserved | Change `port` in `.postgres/data/postgresql.conf` and `DATABASE_URL` to match |
| `Docker Desktop is unable to start` | WSL 2 not installed on a Home edition | Use the portable database, or run `wsl --install` as administrator and reboot |
| `P1012: datasource property url is no longer supported` | `url` was added back to `schema.prisma` | Keep the URL in `prisma.config.ts` only |
| `PrismaClientInitializationError` on startup | Database is not running | `npm run db:up` |
| Login returns 401 with correct credentials | Seed has not run | `npm run db:seed` |
| Login returns 429 | BR-009 rate limit, 5 attempts per minute | Wait 60 seconds |
| API build fails with TS1272 | Interface used in a decorated parameter | Change to `import type` |

## Related Documents

- [environment-variables.md](./environment-variables.md)
- [common-commands.md](./common-commands.md)
- [../handover/current-implementation-state.md](../handover/current-implementation-state.md)
