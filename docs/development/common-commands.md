# Common Commands

All commands run from the repository root unless noted. npm workspaces routes them to the correct app.

## Database

The local database is a portable PostgreSQL 16 instance in `.postgres/` on port **5433**. See [local-setup.md](./local-setup.md) for why Docker is not the default.

```bash
node scripts/pg.mjs setup          # One-time: download, init, create database
npm run db:up                      # Start PostgreSQL
npm run db:down                    # Stop PostgreSQL
npm run db:status                  # Check if it is accepting connections
npm run db:migrate                 # Generate + apply a migration (development)
npm run db:seed                    # Seed Super Admin + default categories
npm run db:studio                  # Open Prisma Studio
```

On a Docker-capable machine you can use the compose file instead:

```bash
npm run db:up:docker               # docker compose up -d postgres
npm run db:down:docker             # docker compose down
```

## Development Servers

```bash
npm run dev:api                    # NestJS with hot reload (port 3001)
npm run dev:web                    # Next.js (port 3000)
```

## Build, Lint, Test

```bash
npm run build                      # Build all workspaces
npm run lint                       # Lint all workspaces
npm run test                       # Test all workspaces
```

Scope any of these to one app with `-w`:

```bash
npm run build -w @autoblog/api
npm run lint -w @autoblog/web
```

## Backend Specific (apps/api)

```bash
npm run db:generate -w @autoblog/api   # Regenerate the Prisma client
npm run db:deploy -w @autoblog/api     # Apply migrations in production
npm run test:e2e -w @autoblog/api      # End-to-end tests
npm run start:prod -w @autoblog/api    # Run the production build
```

Run `db:generate` after every change to `schema.prisma`.

## Direct Database Access

```bash
# Portable instance (set PGPASSWORD=autoblog first)
.postgres/pgsql/bin/psql -h 127.0.0.1 -p 5433 -U autoblog -d autoblog

# Docker instance
docker exec -it autoblog-postgres psql -U autoblog -d autoblog

# Manual backup (development)
.postgres/pgsql/bin/pg_dump -h 127.0.0.1 -p 5433 -U autoblog autoblog > backup.sql
```

## Related Documents

- [local-setup.md](./local-setup.md)
- [environment-variables.md](./environment-variables.md)
- [../database/migrations.md](../database/migrations.md)
