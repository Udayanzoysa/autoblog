# Local Development Setup

Use a current Node.js 22.x release, npm, and either Docker Compose or the Windows x64 portable PostgreSQL setup. The steps run from the repository root. The API requires the [storage module](../../apps/api/src/storage/), which is present in this checkout but absent from the current Git commit. Use this workspace or a revision that includes it.

## Configure the workspace

Create the following files on a fresh setup. Keep your existing local configuration on subsequent runs.

| File | Source or contents |
| --- | --- |
| `.env` | Copy [the root template](../../.env.example) for the Docker database. |
| `apps/api/.env` | Copy [the API template](../../apps/api/.env.example) and match `DATABASE_URL` to the database you start. |
| `apps/web/.env` | Optional with default ports. For a custom setup, set `NEXT_PUBLIC_API_URL` to the browser-facing API base, including `/api/v1`, and `NEXT_PUBLIC_SITE_URL` to the web origin. |

See [environment variables](./environment-variables.md) for storage, port changes, and AdSense settings.

```sh
npm ci
```

## Start PostgreSQL

Choose one database. Both paths can use port 5433 with the default templates.

| Database | First run | Daily start |
| --- | --- | --- |
| Windows x64 portable PostgreSQL 16 | `node scripts/pg.mjs setup` downloads the binaries, initializes the database, and starts it. | `npm run db:up` |
| PostgreSQL 16 in Docker | `npm run db:up:docker` starts the database from the root Compose file. | `npm run db:up:docker` |

The portable script takes `POSTGRES_*` overrides from the shell. Docker Compose uses the root `.env`.

## Prepare the database and start the apps

```sh
npm run db:migrate
npm run db:generate -w @autoblog/api
npm run db:seed
```

Use the full seed on a fresh development database. It creates a Super Admin and WalletBriefly demo content, and it can overwrite selected branding and category fields and remove old demo records. See [migrations and seed](../database/migrations.md).

Start each app in its own terminal.

```sh
npm run dev:api
```

```sh
npm run dev:web
```

| Service | Address |
| --- | --- |
| Public site | [http://localhost:3000](http://localhost:3000) |
| Admin login | [http://localhost:3000/admin/login](http://localhost:3000/admin/login) |
| API health | [http://localhost:3001/api/v1/health](http://localhost:3001/api/v1/health) |
| PostgreSQL | `127.0.0.1:5433` with the default setup |

Sign in using the account seeded from `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the API environment.

## Troubleshooting

| Symptom | Where to look |
| --- | --- |
| API compilation reports missing storage imports | Confirm `apps/api/src/storage/` is included in the checkout. |
| Prisma client has not been generated | Run `npm run db:generate -w @autoblog/api`. |
| Health shows `database: disconnected` | Confirm PostgreSQL is running, then compare the host, port, database, and credentials in `DATABASE_URL` with the database configuration. |
| The web app cannot reach the API | Check that the API is running and that `NEXT_PUBLIC_API_URL`, `PORT`, and `CORS_ORIGIN` agree with the two server addresses. |
| Login returns 401 or 429 | For 401, check that the seed created the account and that it is active. For 429, allow the one-minute login rate-limit window to expire. |
| Uploaded images fail to load after an origin change | Inspect the stored media URL and `STORAGE_PUBLIC_URL`. The URL is saved when the asset is created. |
| Docker is unavailable on Windows | Use the portable database script. |

See [common commands](./common-commands.md) for service management and [testing](./testing-guide.md) for the API smoke test.
