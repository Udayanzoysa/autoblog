# AutoBlog Knowledge Base

AutoBlog is an editorial blog platform with a public reading site and a staff-only admin portal. Its default brand, **WalletBriefly**, ships with personal finance demo content. The web workspace uses Next.js 16 and React 19. The NestJS 11 API workspace uses PostgreSQL 16 through Prisma 7.

> **Looking for everything in one document?** Open the **[Master Knowledge Base & Operations Manual (`KNOWLEDGE_BASE.md`)](./KNOWLEDGE_BASE.md)** — a single-file reference covering the live Vercel + Contabo inventory, full docs index, architecture, Git-to-server sync workflow, backup/restore runbooks, and incident playbooks.

## Start here

| What you need | Where to go |
| --- | --- |
| Run the project locally | [Local setup](./development/local-setup.md) and [common commands](./development/common-commands.md) |
| See which features exist | [Current status](./changelog/current-status.md) and [implementation map](./handover/current-implementation-state.md) |
| Understand how requests and data flow | [System architecture](./architecture/system-overview.md), [REST API](./api/overview.md), and [database migrations](./database/migrations.md) |
| Edit content or branding | [Implementation map](./handover/current-implementation-state.md) for admin routes and access rules |
| Diagnose or operate the stack | [Local troubleshooting](./development/local-setup.md#troubleshooting), [WalletBriefly deployment](./operations/vercel-contabo.md), and [backup and restore](./operations/backup-and-restore.md) |
| Pick up implementation work | [Developer handover](./handover/ai-context.md), [open work](./handover/next-steps.md), [testing guide](./development/testing-guide.md), and [known issues](./changelog/known-issues.md) |
| Understand the product and design intent | [Project overview](./project-overview.md), [requirements](./SRS.md), and [architecture decisions](./decisions/README.md) |

## What the application supports

- Readers can browse and paginate published articles and categories. Article pages include a table of contents, related links, and SEO metadata. The site also serves a sitemap, robots rules, and editorial and policy pages.
- Staff can sign in and manage articles, categories, and media. Super Admins can also manage users and change the site's name, theme, logo, favicon, and default SEO fields.
- Public search, configurable ad slots, a backup portal, and AI auto-posting are open work. Basic AdSense integration points and manual database and media backup procedures are available. See [current status](./changelog/current-status.md).

## Repository map

| Path | Responsibility |
| --- | --- |
| [`apps/web/src/app/`](../apps/web/src/app/) | Public and admin pages, sitemap, and robots rules |
| [`apps/web/src/lib/`](../apps/web/src/lib/) | Public and admin API clients, SEO, and theme helpers |
| [`apps/api/src/`](../apps/api/src/) | NestJS modules, authentication, validation, and business rules |
| [`apps/api/prisma/`](../apps/api/prisma/) | Database schema, migrations, and fresh-install seed |
| [`scripts/`](../scripts/) | Portable PostgreSQL and deployment scripts |
| [`deploy/`](../deploy/) | Production Compose, Caddy routing, and environment template |
| [`docs/`](./) | Project reference, requirements, decisions, and historical notes |

## Reference library

| Area | Documents |
| --- | --- |
| Architecture and data | [Frontend](./architecture/frontend-architecture.md), [storage](./architecture/storage-architecture.md), [schema overview](./database/schema-overview.md), [schema source](../apps/api/prisma/schema.prisma) |
| Editorial modules | [Posts](./modules/blog-posts.md), [categories](./modules/categories.md), [media](./modules/media.md), [SEO](./modules/seo.md), [admin](./modules/admin.md), [users](./modules/users.md), [audit logs](./modules/audit-logs.md) |
| Workflows | [Read a post](./workflows/public-reading.md), [sign in](./workflows/admin-login.md), [create a post](./workflows/post-creation.md), [upload media](./workflows/media-upload.md) |
| Operations | [Deployment](./operations/server-deployment-guide.md), [monitoring](./operations/monitoring.md), [environment variables](./development/environment-variables.md) |
| Planned work | [Search](./modules/search.md), [advertisements](./modules/advertisements.md), [backup](./modules/backup.md), [AI auto-posting](./modules/ai-agent.md), [RSS ingestion](./modules/rss-ingestion.md) |
| Project history | [Completed features](./changelog/completed-features.md), [pending features](./changelog/pending-features.md), [session log](./changelog/session-log.md) |

Use the [implementation map](./handover/current-implementation-state.md), [registered API modules](../apps/api/src/app.module.ts), and [Prisma schema](../apps/api/prisma/schema.prisma) when older reference pages or the SRS describe a different state. When changing a feature, update the affected workflow, API, or data reference and record the change in the [session log](./changelog/session-log.md). Record architectural decisions in [ADRs](./decisions/README.md).
