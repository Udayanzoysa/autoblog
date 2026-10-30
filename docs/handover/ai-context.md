# AI Context — AutoBlog Handover

> **Read this file first** when starting a new AI session on this project.

## Project Purpose

AutoBlog is a modern tech blog platform with a **Dual System Architecture**:

1. **Manual Blog Management Module (Phase 1)** — Rich text editor, custom slugs, Draft/Published status, categories, media
2. **AI Agent & Auto-Posting Module (Phase 2)** — Topic-driven LLM generation, cluster batches, cron publishing via BullMQ

Public Next.js reading site + secure NestJS admin backend.

## Technology Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, TipTap
- **Backend:** NestJS 11, TypeScript (strict mode)
- **Database:** PostgreSQL 16 via Prisma 7 with the `@prisma/adapter-pg` driver adapter
- **Auth:** JWT + Passport.js
- **Storage:** Local filesystem (Phase 1), S3 abstraction (Phase 2+)
- **Queue (Phase 2):** Redis + BullMQ
- **AI (Phase 2):** OpenAI or Gemini via provider abstraction

## Dual System Architecture

```mermaid
flowchart TB
    subgraph Phase1["Phase 1 — Manual Blog"]
        Admin --> Editor[Rich Text Editor]
        Editor --> API1[BlogPostsModule]
    end

    subgraph Phase2["Phase 2 — AI Agent"]
        Admin2[Super Admin] --> Config[Topic + Schedule Config]
        Config --> Cron[NestJS Cron]
        Cron --> Queue[BullMQ Workers]
        Queue --> LLM[OpenAI/Gemini]
        LLM --> API2[BlogPostsModule]
    end

    API1 --> DB[(blog_posts PostgreSQL)]
    API2 --> DB
    DB --> Public[Next.js Public Site]
```

## Repository Structure

```text
autoblog/
├── apps/web/          # NOT CREATED YET
├── apps/api/          # NOT CREATED YET
├── packages/shared/   # NOT CREATED YET
├── docs/              # EXISTS — full project wiki
├── storage/           # NOT CREATED YET
└── docker-compose.yml # NOT CREATED YET
```

## Important Business Rules

1. Only **Published** posts visible to public readers
2. Every published post must belong to at least one category
3. Post and category slugs must be unique
4. Manual posts: `source = MANUAL`; AI posts: `source = AI_GENERATED`
5. Rich text editor required for manual posts (H1/H2/H3, images, links, highlights, attachments)
6. Custom URL slugs supported for SEO
7. **Never** call LLM inside HTTP handlers — BullMQ workers only (Phase 2)
8. AI content must pass **human-likeness quality gate (≥95%)** before auto-publish
9. **`source=AI_GENERATED` never exposed publicly** — no AI markers in HTML/meta/JSON-LD/API
10. AI posts use **author persona bylines** — identical public rendering to manual posts
11. Media storage must use adapter pattern for S3 migration

## Current Implementation Status

| Component | Status |
|---|---|
| Documentation wiki + SRS v1.1 | Complete (planning) |
| Dual System Architecture spec | Complete (planning) |
| `apps/web` | Not started |
| `apps/api` | Not started |
| Database migrations | Not started |
| Docker setup | Not started |

## Completed Modules

None — planning/documentation phase only.

## Pending Modules

### Phase 1 (Manual Blog)
1. Project scaffolding
2. Authentication + Users
3. Categories + Blog Posts (rich text editor)
4. Media + Search + Ads + Backup
5. Public website + Admin portal
6. SEO + Audit logs

### Phase 2 (AI Agent — Do Not Start Until Phase 1 Complete)
- AI Agent module ([modules/ai-agent.md](../modules/ai-agent.md))
- Redis + BullMQ queue workers
- Cron publishing scheduler
- RSS ingestion (optional)
- S3 storage migration

## Known Issues

- **Docker does not work on this machine.** Windows 11 Home has no Hyper-V, and WSL 2 is not installed, so Docker Desktop cannot start. The local database is a portable PostgreSQL 16 instance in `.postgres/` managed by `scripts/pg.mjs`. `docker-compose.yml` is still maintained for Docker-capable machines.
- **The database runs on port 5433, not 5432.** Port 5432 is reserved at the system level and returns `EACCES` on bind.
- No tests beyond a health-check e2e smoke test.

## Prisma 7 Gotchas

Prisma 7 changed how connections are configured. Anyone touching the database layer needs to know:

- The `url` property is **not allowed** in the `datasource` block of `schema.prisma`. It lives in `apps/api/prisma.config.ts` instead.
- `PrismaClient` **must** be constructed with a driver adapter: `new PrismaClient({ adapter: new PrismaPg({ connectionString }) })`. See `src/prisma/prisma.service.ts`.
- The seed command is declared in `prisma.config.ts` under `migrations.seed`, not in `package.json`.

## Important File Paths

| Path | Purpose |
|---|---|
| `docs/SRS.md` | Full requirements (v1.2 — Dual Architecture) |
| `docs/handover/current-implementation-state.md` | What is actually built right now |
| `apps/api/prisma/schema.prisma` | Database schema (source of truth) |
| `apps/api/src/auth/` | JWT authentication and role guard |
| `apps/web/src/components/admin/` | Admin shell and auth provider |
| `docs/modules/blog-posts.md` | Manual blog module spec (next to build) |
| `docs/modules/content-quality.md` | Human-like AI content & crawler parity |

## Queue and Worker Information (Phase 2)

- **Redis + BullMQ** for AI generation jobs
- **NestJS Cron** for publishing scheduler
- Job types: `ai-generate-post`, `ai-generate-cluster`, `ai-publish-scheduled`
- See [architecture/queue-and-workers.md](../architecture/queue-and-workers.md)

## Exact Next Recommended Tasks

The environment is fully working — start with `npm run db:up`, then the two dev servers.

1. CategoriesModule — backend CRUD plus admin pages
2. BlogPostsModule — CRUD, custom slug, Draft/Published toggle, TipTap editor
3. Public reading pages (home, article, category) with SEO metadata
4. MediaModule with the local storage adapter
5. Tests for the auth and posts flows
