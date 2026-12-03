# Database Migrations and Seed

The [Prisma schema](../../apps/api/prisma/schema.prisma) defines the models and relations. The [migration directory](../../apps/api/prisma/migrations/) contains the SQL history. Prisma 7 reads `DATABASE_URL` through [the CLI configuration](../../apps/api/prisma.config.ts), and the Nest API connects using [the PostgreSQL driver adapter](../../apps/api/src/prisma/prisma.service.ts).

## Migration history

| Migration | Changes |
| --- | --- |
| `20260727225819_init` | Users, posts, categories, post-category joins, media assets, advertisements, backup logs, and audit logs |
| `20260808200000_site_settings` | Site settings for branding and presentation |
| `20260810000000_seo_fields_and_redirects` | SEO metadata fields and post/category slug redirects |

Advertisements and backup logs have tables in the schema. Their application modules are [open work](../changelog/current-status.md#open-work).

## Commands

Run these from the repository root.

| Command | Purpose |
| --- | --- |
| `npm run db:migrate` | Generate and apply development migrations with `prisma migrate dev`. |
| `npm run db:generate -w @autoblog/api` | Generate the Prisma client for a fresh checkout or schema change. |
| `npm run db:deploy -w @autoblog/api` | Apply pending migrations with `prisma migrate deploy`. The API container also does this at startup. |
| `npm run db:seed` | Run the full fresh-install seed. |
| `npm run db:studio` | Browse the configured database in Prisma Studio. |

Create a new migration for each change to an applied schema.

## Seed behavior

The [seed script](../../apps/api/prisma/seed.ts) creates the initial Super Admin from `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_NAME`, initializes WalletBriefly settings and categories, and adds demo articles and images. On a populated database it can change the existing seed account's name, overwrite selected branding and category fields, and remove legacy demo records. Use this seed for a fresh database. Uploads and generated images are stored separately from PostgreSQL.

See [local setup](../development/local-setup.md) and [backup and restore](../operations/backup-and-restore.md).
