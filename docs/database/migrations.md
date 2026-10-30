# Database Migrations

## Status

The initial migration `20260727225819_init` is applied and the seed has run. The database is a portable PostgreSQL 16 instance on **port 5433** — see [../development/local-setup.md](../development/local-setup.md).

## Migration Tool

Prisma Migrate ([ADR-004](../decisions/ADR-004-prisma-orm.md)).

The schema is the single source of truth at `apps/api/prisma/schema.prisma`. Migrations are generated from schema changes rather than written by hand.

## Location

```text
apps/api/prisma/migrations/
```

## Commands

| Command | Purpose |
|---|---|
| `npm run db:migrate` | Generate and apply a migration in development |
| `npm run db:deploy` | Apply pending migrations in production (no generation) |
| `npm run db:generate` | Regenerate the Prisma client after a schema change |
| `npm run db:seed` | Run `prisma/seed.ts` |
| `npm run db:studio` | Open Prisma Studio |

## Prisma 7 Configuration

The connection URL is configured in `apps/api/prisma.config.ts`, **not** in `schema.prisma`. Adding a `url` property back to the `datasource` block causes error `P1012`.

```typescript
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations', seed: 'tsx prisma/seed.ts' },
  datasource: { url: env('DATABASE_URL') },
});
```

## Initial Migration

`20260727225819_init` created every table in one migration:

| Table | Notes |
|---|---|
| `users` | Includes the `UserRole` and `UserStatus` enums |
| `categories` | Unique slug |
| `blog_posts` | Includes `PostStatus` and the internal `PostSource` enum |
| `post_categories` | Many-to-many join table |
| `media_assets` | |
| `advertisements` | Includes the `AdSlot` enum |
| `backup_logs` | Includes the `BackupStatus` enum |
| `audit_logs` | Append-only |

## Seed Data

`prisma/seed.ts` is idempotent and can be re-run safely. Both parts have been executed.

- **Categories** — Software, Hardware, AI, Gadgets (upserted by slug)
- **Super Admin** — created from `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_NAME`; skipped if the email already exists

## Rules

- Never edit an applied migration — change the schema and generate a new one
- Never commit a migration that has not been applied locally
- Regenerate the client (`npm run db:generate`) after every schema change
- Document breaking schema changes in the session log

## Related Documents

- [tables.md](./tables.md)
- [../decisions/ADR-004-prisma-orm.md](../decisions/ADR-004-prisma-orm.md)
- [../development/local-setup.md](../development/local-setup.md)
