# Session Log

Append a new entry after every meaningful development session.

## 2026-12-04 – WalletBriefly editorial automation

- Added an n8n pipeline for U.S. personal finance drafts using current web research, existing site coverage, and optional Google Search Console queries. Draft generation runs at 05:00 and 17:00 Asia/Colombo. Reviewers choose the 08:00 or 20:00 publication slot.
- Added the private draft and delivery records, the admin review queue, and the scheduled publisher. Email attachments are matched to the sender and thread. An accepted image or staff edit resets approval, and both reviewers receive the new revision. Published images use the existing cover and social preview fields.
- Applied all Prisma migrations to isolated PostgreSQL. API end-to-end tests verified private access, idempotent submission, delivery and revision gates, image validation, exclusion of early and duplicate publications, and expired-slot handling. The web production build and n8n mock checks passed. A local run of the built site verified canonical and social metadata, article structured data, and sitemap inclusion for the published article only.
- Updated status to **implemented and verified locally**. Production work remains on the [activation checklist](../operations/editorial-automation.md#check-before-activation), including live n8n import, Gmail/OpenAI credentials, and verification of both slots.

---

## 2026-08-10 – Milestone 6: Google-friendly SEO

### User Request

Implement Google-friendly SEO for home, category, and article: admin SEO
fields, slug redirects, crawl metadata/JSON-LD, sitemap `lastModified`.

### Work Completed

- Prisma SEO fields + `SlugRedirect`; API create/update + public `GET /redirects`
- Admin `SeoFields` on settings, categories, and post editor (SERP preview)
- Public `generateMetadata`, JSON-LD (WebSite/Organization, CollectionPage,
  Article + `dateModified`), middleware 301 for renamed slugs
- Sitemap `lastModified`; wiki updates (seo, APIs, changelog)

### Verification Results

| Check | Result |
|---|---|
| Settings SEO in homepage `<head>` | Title/description/keywords + WebSite JSON-LD |
| Article keywords + `dateModified` | Present |
| Renamed post slug | API redirect + web **301** to canonical |
| Missing slug | 404 |
| Sitemap | Published posts + `lastmod` |

### Next Steps

- Search / Advertisements / Backup modules
- Tests

---

## 2026-08-08 – Milestone 5: Public Redesign and Site Settings

### User Request

Implement the approved plan: TechDiscourse public redesign, admin-configurable
site settings, and seeded sample posts with featured images.

### Work Completed

- `SiteSettings` Prisma model/migration, public + Super Admin API
- Seed: TechDiscourse defaults, 6 demo images, 8 published posts
- Admin `/admin/settings` (brand, colors, buttons, sidebar widgets, footer)
- Public redesign: CSS tokens, Syne/DM Sans, hero, cards, sidebar, article TOC, mobile nav, theme toggle
- Wiki updates for status, pending/completed, public-website, APIs, handover

### Verification Results

| Check | Result |
|---|---|
| `GET /settings` | TechDiscourse defaults |
| Seeded homepage | Hero + cards with `/uploads` images |
| Accent change via admin | Appears in public HTML CSS vars after refresh |
| Article + category pages | 200 with redesigned chrome |

### Next Steps

- Search module (replace `/search` stub)
- Advertisements and Backup modules
- Tests

---

## 2026-07-27 – Initial SRS and Project Wiki

### User Request

Create a full SRS for AutoBlog Phase 1 tech blog platform and establish a complete project wiki so any AI agent can understand and continue the project.

### Work Completed

- Created full SRS document (`docs/SRS.md`) following ISO/IEC/IEEE 29148 structure
- Created project wiki with module map, architecture docs, API specs, database design
- Created AI handover context and current status files
- Mapped all Phase 1 modules with individual module documentation
- Documented Phase 2 AI auto-posting as deferred/planned

### Files Changed

- `docs/SRS.md`
- `docs/README.md`
- `docs/project-overview.md`
- `docs/handover/ai-context.md`
- `docs/changelog/current-status.md`
- `docs/changelog/session-log.md`
- All files under `docs/architecture/`, `docs/modules/`, `docs/api/`, `docs/database/`, `docs/workflows/`, `docs/decisions/`, `docs/development/`, `docs/operations/`, `docs/changelog/`, `docs/handover/`, `docs/requirements/`

### Database Changes

- None (schema designed in documentation only)

### API Changes

- None (endpoints designed in documentation only)

### Documentation Updated

- Entire `docs/` wiki created

### Decisions Made

- ADR-001: Next.js + NestJS + PostgreSQL stack
- ADR-002: Monorepo structure with `apps/web` and `apps/api`
- ADR-003: Local storage with S3 adapter abstraction
- Phase 2 AI/queue features documented but not implemented

### Known Issues

- No application code exists yet

### Next Steps

- Scaffold monorepo and Docker Compose
- Implement authentication module first

---

## 2026-07-27 – Project Wiki and Module Map

### User Request

Create a complete project wiki following the AstroAI documentation template structure, mapping all AutoBlog modules so any AI agent can understand and continue the project.

### Work Completed

- Created full `docs/` wiki structure adapted for AutoBlog (not AstroAI)
- Mapped 14 modules with individual documentation files
- Created architecture, API, database, workflow, decision, development, operations, and handover docs
- Marked Phase 2 modules (AI, RSS, queues) as deferred
- Omitted irrelevant sections (mobile, payments, astrology, notifications)

### Files Changed

- Entire `docs/` folder (50+ markdown files)

### Database Changes

- None

### API Changes

- None

### Documentation Updated

- Full project wiki created

### Decisions Made

- Wiki structure adapted from AstroAI template for tech blog scope
- Phase 1 modules documented as planned/not implemented

### Known Issues

- No source code exists yet

## 2026-07-27 – Dual System Architecture (SRS v1.1)

### User Request

Incorporate Dual System Architecture into SRS and wiki: Manual Blog Management Module + AI Agent & Automated Auto-Posting Module with rich text editing, custom slugs, cluster generation, and cron scheduling.

### Work Completed

- Updated SRS to v1.1 with Dual System Architecture section
- Added FR-POST-011–015 (rich text, custom slugs, attachments)
- Added FR-AI-001–018 (AI Agent full specification)
- Created `docs/modules/ai-agent.md` with cluster generation and scheduler specs
- Updated admin.md with rich text editor and AI admin pages
- Updated blog-posts.md as Manual Blog Management module
- Rewrote ai-auto-posting workflow with sequence diagrams
- Updated ai-context.md, current-status.md, functional-requirements.md
- Updated ai-architecture.md and README module map

### Files Changed

- `docs/SRS.md` (v1.1)
- `docs/requirements/functional-requirements.md`
- `docs/modules/ai-agent.md` (created)
- `docs/modules/admin.md`
- `docs/modules/blog-posts.md`
- `docs/modules/ai-auto-posting.md`
- `docs/workflows/ai-auto-posting.md`
- `docs/handover/ai-context.md`
- `docs/changelog/current-status.md`
- `docs/architecture/ai-architecture.md`
- `docs/README.md`

### Decisions Made

- Dual System Architecture: Manual (Phase 1) + AI Agent (Phase 2) share `blog_posts` table
- AI cluster generation minimum 5 posts per seed topic
- Cron scheduler supports posts/day with inverted interval cycles
- LLM calls restricted to BullMQ workers only

### Next Steps

- Scaffold monorepo
- Implement Manual Blog Management (Phase 1) first

---

## 2026-07-27 – Human-Like Content Quality (SRS v1.2)

### User Request

Ensure AI-generated content reads like human-written blogs and avoids Google crawler AI-detection markers in public output.

### Work Completed

- SRS v1.2 with FR-AI-019–029 (humanization, quality gate, crawler parity, E-E-A-T)
- Created `docs/modules/content-quality.md`
- Updated SEO, ai-agent, business rules, acceptance criteria, handover

### Decisions Made

- Four-pass pipeline: draft → humanize → quality gate → SEO enrich
- `source=AI_GENERATED` internal only — never in public HTML/API/JSON-LD
- Default human-likeness threshold 95%; publish jitter on schedules
- Author persona bylines on all AI posts

### Next Steps

- Scaffold monorepo; Phase 1 manual blog first

---

## 2026-07-27 – Milestones 0 & 1 (Scaffolding, Database, Authentication)

### User Request

Summarize the documentation, produce an implementation plan, and confirm whether the project is ready to start.

### Decisions Made

Four open questions were resolved with the user before writing code:

| Question | Decision |
|---|---|
| Database hosting | Docker Desktop with `docker-compose.yml` |
| ORM | Prisma (ADR-004) |
| Rich text editor | TipTap (ADR-005) |
| First implementation slice | Milestones 0 + 1 |

### Work Completed

**Milestone 0 — Scaffolding**

- Initialized git and an npm workspaces monorepo
- Root `README.md`, `.gitignore`, `.env.example`, `docker-compose.yml` (PostgreSQL 16)
- Scaffolded `apps/api` (NestJS 11) and `apps/web` (Next.js 16, React 19, Tailwind v4)
- Enabled TypeScript strict mode in the API per the coding standards

**Milestone 1 — Database and Authentication**

- Prisma schema: `User`, `Category`, `BlogPost`, `PostCategory`, `MediaAsset`, `Advertisement`, `BackupLog`, `AuditLog` plus 6 enums
- Seed script for the Super Admin and four default categories
- `AuthModule` — login, logout, `/auth/me`, JWT strategy, `RolesGuard`
- `UsersModule` — CRUD with last-Super-Admin protection
- `AuditLogService` recording login success and failure
- Global exception filter matching `docs/api/error-codes.md`
- Admin login page, `AuthProvider`, and `AdminShell` with role-aware navigation

### Issues Encountered

- **Prisma 7 breaking change.** `url` is no longer permitted in the schema `datasource` block. Resolved by adding `apps/api/prisma.config.ts` and constructing `PrismaClient` with `@prisma/adapter-pg`.
- **`isolatedModules` + `emitDecoratorMetadata`.** Interfaces used in decorated parameter signatures require `import type`.
- **`react-hooks/set-state-in-effect`.** Removed the optimistic cached-user read from `AuthProvider`; the profile is now set only in the async resolution.

### Blocked

Docker is not installed on the development machine, so `prisma migrate dev` and `prisma db seed` have not run. No runtime verification against a live database has happened yet.

### Next Steps

- Install Docker Desktop, then run `npm run db:up && npm run db:migrate && npm run db:seed`
- Verify the login flow end to end
- Implement CategoriesModule, then BlogPostsModule with the TipTap editor

---

## 2026-07-28 – Database Unblocked and Milestone 1 Verified

### User Request

Diagnose `npm run db:up` failing with "failed to connect to the docker API".

### Investigation

| Finding | Detail |
|---|---|
| Docker CLI installed | v29.6.2 at `AppData\Local\Programs\DockerDesktop` |
| Docker Desktop launches but engine dies | `Error response from daemon: Docker Desktop is unable to start` |
| Root cause | Windows 11 **Home** Single Language has no Hyper-V, so Docker needs WSL 2 — and WSL is not installed |
| Hardware | `HypervisorPresent: True`, so `wsl --install` would work, but needs admin plus a reboot |
| Second, separate problem | Binding `127.0.0.1:5432` returns `EACCES` although nothing listens on it and `netsh` shows no exclusions. Stopping Docker did not release it. Port 5433 binds fine |

### Decision

Use a **portable PostgreSQL 16** instance in `.postgres/` instead of Docker: no administrator rights, no reboot, gitignored, and driven by `scripts/pg.mjs` (`setup`, `start`, `stop`, `status`). `docker-compose.yml` is retained for Docker-capable machines via `npm run db:up:docker`.

The database listens on **5433**; `DATABASE_URL` and `POSTGRES_PORT` were updated accordingly.

### Work Completed

- Downloaded, extracted, and initialized PostgreSQL 16.10 in `.postgres/`
- Created `scripts/pg.mjs` so a fresh clone can reproduce the setup with one command
- Applied migration `20260727225819_init` — 8 tables, 6 enums
- Ran the seed: Super Admin plus four categories
- Verified the whole stack end to end

### Bug Found and Fixed

`@Throttle({ login: { ... } })` in `AuthController` named a throttler that was never registered in `ThrottlerModule.forRoot`, which only defines `default`. NestJS silently ignores an unknown throttler name, so **BR-009 was not being enforced** — seven consecutive failed logins all returned 401. Changing the key to `default` fixed it; the 6th attempt now returns 429.

This is worth remembering: a typo in a `@Throttle` key fails open rather than erroring.

### Verification Results

| Check | Result |
|---|---|
| `GET /health` | `{"status":"ok","database":"connected"}` |
| Login, correct credentials | 200, JWT issued, `SUPER_ADMIN` |
| Wrong password vs unknown email | Identical 401 — no account enumeration |
| Protected route without token | 401 `TOKEN_INVALID` |
| Users list with token | 200, no `passwordHash` in the payload |
| Malformed body | 400 `VALIDATION_ERROR` with field details |
| 6th login in a minute | 429 |
| `audit_logs` | `LOGIN_SUCCESS` and `LOGIN_FAILED` written; throttled requests correctly absent |
| Web routes `/`, `/admin/login`, `/admin` | All 200 |

### Next Steps

- Implement CategoriesModule (backend CRUD plus admin pages)
- Then BlogPostsModule with the TipTap editor, custom slug, and Draft/Published toggle

---

## 2026-08-08 – Milestone 2: Categories and Blog Posts Backends

### User Request

Start the remaining Phase 1 backend modules.

### Work Completed

- `CategoriesModule` — admin CRUD plus public list and slug lookup
- `BlogPostsModule` — admin CRUD, publish/unpublish, public list and detail, `GET /categories/:slug/posts`
- Shared `slugify()` helper and `SLUG_PATTERN` validator used by both modules
- HTML sanitization on write via `sanitize-html`
- `AuditAction` extended with `POST_CREATED` and `POST_PUBLISHED`
- Reconciled `pending-features.md`, which still listed completed Milestone 0–1 work

### Decisions

| Decision | Reasoning |
|---|---|
| Sanitize on **write**, not render | No code path can then serve unsanitized HTML, and stored content is always safe |
| Public list returns `categories` **array** | The schema is many-to-many; the old docs showed a single `category` object |
| Renaming a category leaves its slug alone | Changing a live URL should be deliberate, not a side effect of fixing a typo |
| `unpublish` keeps `publishedAt` | A temporarily withdrawn post retains its original publication date |
| Only **published** usage blocks category deletion | Cascading join rows would leave a published post with no category, violating BR-002; orphaning drafts is harmless |
| Categories and Posts need only a JWT, not Super Admin | Matches the admin sidebar, where Users is the only Super Admin–only entry |
| `data:` URLs rejected in content | Prevents an SVG payload smuggling script through `<img>` |

### Issues Encountered

`sanitize-html`'s option is `allowProtocolRelative`, not `allowProtocolRelativeUrls`; the
editor-facing lint did not surface it and only the `tsc --watch` output caught the error.

### Verification Results

| Check | Result |
|---|---|
| Publish without a category | 400 `VALIDATION_ERROR`, detail on `categoryIds` (BR-002) |
| Publish with a category | 200, `publishedAt` set |
| `<script>` in content | Stripped; `target` link gained `rel="noopener noreferrer"` |
| Draft by public slug | 404 (BR-001) |
| `source` in public detail | Absent (BR-AI-007) |
| Duplicate slug | 409 `SLUG_CONFLICT` (BR-003) |
| `GET /categories/ai/posts` | 200; unknown category returns 404 |
| Delete category in use | 409 `CATEGORY_IN_USE` |

Verified with a locally minted JWT signed from `JWT_SECRET`, avoiding any password handling.
All test posts were deleted afterwards; `GET /posts` returned to a total of 0.

### Next Steps

- MediaModule with the local storage adapter — unblocks featured and inline images
- Admin UI for categories and posts, including the TipTap editor
- Search, Advertisements, Backup

---

## 2026-12-04 — Project Knowledge Base

- Reworked the [knowledge base home](../README.md) and handover to match the current application source.
- Updated the architecture, route and API maps, local setup, testing, and migration references. Recorded the storage source dependency for fresh checkouts.

## 2026-12-04 — WalletBriefly Production Cutover

- Switched Contabo to the HTTPS API and uploads hostname. Preserved the running PostgreSQL container and backed up the database and uploads before cutover.
- Configured the API to accept the Vercel `www` origin and migrated six saved media URLs to HTTPS.
- Verified the public API, homepage, article and optimized image, sitemap, and admin login page. Stopped the legacy web container after the checks passed. See the [deployment runbook](../operations/vercel-contabo.md).

## 2026-12-04 — WalletBriefly Branding

- Applied the WalletBriefly name, tagline, and evergreen-and-mint theme to the live site settings and the installation defaults.
- Published the updated public title and wallet favicon in Vercel. Verified the new branding and theme on the live homepage and a published article.

## 2026-12-04 — WalletBriefly SEO Setup

- Aligned sitemap URLs, the sitemap address in `robots.txt`, and canonical links with the live `www` redirect. Verified all 21 sitemap addresses and sampled page metadata in production.
- Audited the published guides for U.S. readers. The first editorial priority is the debt payoff comparison, with a worked example, source citations, and a named byline.

## 2026-12-04 — Dockerization, Master Knowledge Base & Server Git Sync

- Added production `Dockerfile`s, `deploy/` Docker Compose & Caddy configs (split Contabo API + full-stack fallback), proxy-aware rate limiting, and tracked `apps/api/src/storage/` in Git.
- Created the single-file [Master Knowledge Base & Operations Manual](../KNOWLEDGE_BASE.md) and Git-based server sync scripts (`scripts/deploy.ps1`, `scripts/sync-server.sh`), syncing `/opt/autoblog` on `77.216.165.57` with `origin/main`.
