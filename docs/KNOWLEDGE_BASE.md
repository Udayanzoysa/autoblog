# AutoBlog (WalletBriefly) — Master Knowledge Base & Operations Manual

> **Single-file project & operations knowledge base** covering the complete AutoBlog / **WalletBriefly** platform: live production inventory, full documentation index, architecture & business rules, Git-synced deployment pipeline, server runbooks, backup/restore procedures, and incident playbooks.

---

## Table of Contents

1. [Executive Summary & Live Production Inventory](#1-executive-summary--live-production-inventory)
2. [Project-Wide Documentation Index](#2-project-wide-documentation-index)
3. [System Architecture & Request Flows](#3-system-architecture--request-flows)
4. [Application Modules, Routes & Business Rules](#4-application-modules-routes--business-rules)
   - [Article images and AI agent handoff](#article-images-and-ai-agent-handoff)
5. [Release Workflow: Git Push & Server Sync](#5-release-workflow-git-push--server-sync)
6. [Server Operations Runbooks](#6-server-operations-runbooks)
7. [Backup, Restore & Disaster Recovery](#7-backup-restore--disaster-recovery)
8. [Incident Playbooks & Troubleshooting FAQ](#8-incident-playbooks--troubleshooting-faq)

---

## 1. Executive Summary & Live Production Inventory

**AutoBlog** (live brand: **WalletBriefly**) is an SEO-first editorial and personal finance blog platform built as an npm workspace monorepo:
- **Frontend (`@autoblog/web`)**: Next.js 16 (App Router), React 19, Tailwind CSS v4, TipTap rich-text editor.
- **Backend (`@autoblog/api`)**: NestJS 11 REST API (`/api/v1`), Passport JWT auth, Prisma 7 ORM (`@prisma/adapter-pg`), Helmet, `@nestjs/throttler`.
- **Database & Storage**: PostgreSQL 16 + local persistent media storage (`/uploads/*`) with an S3 adapter abstraction ready for future object storage.

### Live Production Topology (Split Vercel + Contabo Architecture)

| Component | Live Endpoint / Location | Hosting / Runtime | Notes |
| --- | --- | --- | --- |
| **Public Website** | `https://www.walletbriefly.com` | **Vercel** (`apps/web`) | Apex `walletbriefly.com` 308-redirects to `www.walletbriefly.com` |
| **Admin Portal** | `https://www.walletbriefly.com/admin` | **Vercel** (`apps/web`) | Staff login at `/admin/login`; RBAC (`SUPER_ADMIN`, `BLOGGER`) |
| **REST API** | `https://api.walletbriefly.com/api/v1` | **Contabo VPS** (`84.247.138.71`) | Health endpoint: `/api/v1/health` |
| **Uploaded Media** | `https://api.walletbriefly.com/uploads/*` | **Contabo VPS** (`84.247.138.71`) | Served by NestJS from `autoblog_storage_data` |
| **DNS Registrar** | `walletbriefly.com` | **Porkbun** | `api` A → `84.247.138.71`, apex and `www` → Vercel |
| **Git Repository** | `https://github.com/Udayanzoysa/autoblog.git` | **GitHub** (`main` branch) | Source of truth for both Vercel and `/opt/autoblog` on Contabo |

### Contabo VPS Inventory (`84.247.138.71`)

| Property | Value |
| --- | --- |
| **OS & Kernel** | Ubuntu 24.04 LTS (x86_64) |
| **Container Engine** | Docker Engine 29.x + Docker Compose v5.x |
| **Firewall (UFW)** | `OpenSSH` (22), `80/tcp`, `443/tcp` (IPv4 & IPv6) |
| **Repo Checkout** | `/opt/autoblog` (Git clone tracking `origin/main`) |
| **Server Secrets** | `/opt/autoblog/deploy/.env` (`chmod 600`, untracked by Git) |
| **Active Compose Files** | `deploy/docker-compose.contabo.yml` and `deploy/docker-compose.contabo.nginx.yml` |
| **Nginx site** | `/etc/nginx/conf.d/walletbriefly-api.conf` proxies to `127.0.0.1:3301` |
| **Docker Network** | `autoblog_internal` (private bridge; Postgres is never exposed to the host) |
| **Docker Volumes** | `autoblog_postgres_data`, `autoblog_storage_data`, `autoblog_backup_data`, `walletbriefly-n8n_n8n_data` |
| **Co-hosted workloads** | Use the `autoblog` and `walletbriefly-n8n` Compose projects for WalletBriefly operations. Validate shared Nginx before reloading it. |

> [!NOTE]
> A full-stack single-VPS Docker configuration (`deploy/docker-compose.prod.yml` + `deploy/Caddyfile`) is also maintained in the repository so the entire stack (including `autoblog-web`) can run on Contabo alone if ever needed.

---

## 2. Project-Wide Documentation Index

Use this directory to jump to detailed reference files across `docs/`:

### Getting Started & Local Development
- [Documentation Home](./README.md) — Quick entry table and workspace summary
- [Project Overview](./project-overview.md) — Product vision, personas, and phase boundaries
- [Local Setup Guide](./development/local-setup.md) — Zero-admin portable PostgreSQL (`.postgres/` on port `5433`) or Docker setup
- [Common Commands](./development/common-commands.md) — Workspace npm scripts, Prisma commands, and build tasks
- [Environment Variables](./development/environment-variables.md) — Full variable reference for root, API, and Web
- [Coding Standards](./development/coding-standards.md) & [Git Workflow](./development/git-workflow.md)
- [Testing Guide](./development/testing-guide.md) — Unit, e2e, and smoke verification steps

### Architecture & Design Decisions
- [System Overview](./architecture/system-overview.md) — High-level component interaction
- [Backend Architecture](./architecture/backend-architecture.md) — NestJS module boundaries, guards, pipes, and filters
- [Frontend Architecture](./architecture/frontend-architecture.md) — Next.js App Router groups `(public)` and `admin`, RSC data fetching, and theming
- [Database Architecture](./architecture/database-architecture.md) — PostgreSQL 16 + Prisma 7 driver adapter setup
- [Storage Architecture](./architecture/storage-architecture.md) — `StorageService` + `LocalStorageAdapter` / `S3StorageAdapter`
- [Security Architecture](./architecture/security-architecture.md) — JWT auth, RBAC, HTML sanitization, CORS, Helmet, and rate limiting
- [Deployment Architecture](./architecture/deployment-architecture.md) — Hosting topologies
- [Architecture Decision Records (ADRs)](./decisions/README.md):
  - [ADR-001: Tech Stack](./decisions/ADR-001-tech-stack.md)
  - [ADR-002: Monorepo Structure](./decisions/ADR-002-monorepo-structure.md)
  - [ADR-003: Local Storage with S3 Abstraction](./decisions/ADR-003-local-storage-with-s3-abstraction.md)
  - [ADR-004: Prisma ORM](./decisions/ADR-004-prisma-orm.md)
  - [ADR-005: TipTap Editor](./decisions/ADR-005-tiptap-editor.md)

### API & Database Reference
- [REST API Overview](./api/overview.md) — Base path `/api/v1`, response envelopes, pagination
- [Authentication API](./api/authentication-api.md) — `/auth/login`, `/auth/logout`, `/auth/me`
- [Public API](./api/public-api.md) — `/posts`, `/categories`, `/settings`, `/redirects`, `/health`
- [Admin API](./api/admin-api.md) — `/admin/posts`, `/admin/categories`, `/admin/media`, `/admin/users`, `/admin/settings`
- [Error Codes](./api/error-codes.md) — Standardized error payloads
- [Database Schema Overview](./database/schema-overview.md), [Tables](./database/tables.md), [Relationships](./database/relationships.md), [Indexes](./database/indexes.md), and [Migrations](./database/migrations.md)

### Modules & End-to-End Workflows
- **Implemented Modules**: [Authentication](./modules/authentication.md), [Users](./modules/users.md), [Blog Posts](./modules/blog-posts.md), [Categories](./modules/categories.md), [Media](./modules/media.md), [SEO](./modules/seo.md), [Public Website](./modules/public-website.md), [Admin Portal](./modules/admin.md), [Audit Logs](./modules/audit-logs.md)
- **Planned / Phase 2 Modules**: [Search](./modules/search.md), [Advertisements](./modules/advertisements.md), [Backup Portal](./modules/backup.md), [AI Agent](./modules/ai-agent.md), [AI Auto-Posting](./modules/ai-auto-posting.md), [RSS Ingestion](./modules/rss-ingestion.md), [Content Quality](./modules/content-quality.md)
- **Workflows**: [Public Reading](./workflows/public-reading.md), [Admin Login](./workflows/admin-login.md), [Post Creation](./workflows/post-creation.md), [Media Upload](./workflows/media-upload.md), [Database Backup](./workflows/database-backup.md), [WalletBriefly editorial workflow](./workflows/ai-auto-posting.md)

### Operations, Requirements & Handover
- [Vercel + Contabo Production Runbook](./operations/vercel-contabo.md) — Live split deployment guide
- [Single-Server Docker Deployment Guide](./operations/server-deployment-guide.md) — Contabo Docker setup & standalone fallback
- [Deployment Checklist](./operations/deployment.md), [Monitoring](./operations/monitoring.md), [Backup & Restore](./operations/backup-and-restore.md)
- [SRS](./SRS.md), [Functional Requirements](./requirements/functional-requirements.md), [Non-Functional Requirements](./requirements/non-functional-requirements.md), [Business Rules](./requirements/business-rules.md), [Acceptance Criteria](./requirements/acceptance-criteria.md)
- [Implementation Map](./handover/current-implementation-state.md), [AI/Developer Context](./handover/ai-context.md), [Important Warnings](./handover/important-warnings.md), [Next Steps](./handover/next-steps.md)
- [Current Status](./changelog/current-status.md), [Completed Features](./changelog/completed-features.md), [Pending Features](./changelog/pending-features.md), [Known Issues](./changelog/known-issues.md), [Session Log](./changelog/session-log.md)

---

## 3. System Architecture & Request Flows

```mermaid
flowchart LR
  Reader["Reader / Staff Browser"] -->|"HTTPS"| Vercel["Vercel (www.walletbriefly.com)\nNext.js 16 App Router"]
  Reader -->|"Admin API & /uploads/*"| Nginx["Contabo Nginx (:443)\napi.walletbriefly.com"]
  Vercel -->|"SSR / Middleware fetch\nhttps://api.walletbriefly.com/api/v1"| Nginx
  Nginx -->|"127.0.0.1:3301"| API["autoblog-api (NestJS :3001)"]
  API --> PG[("autoblog-postgres\nPostgreSQL 16")]
  API --- Vol[("autoblog_storage_data\n/data/storage")]
```

### Key Architectural Mechanics

1. **Dual-Mode API Resolution (`apps/web/src/lib/api-client.ts` & `middleware.ts`)**
   - Browser requests always use `NEXT_PUBLIC_API_URL` (`https://api.walletbriefly.com/api/v1`).
   - Server-side rendering and Next.js middleware check `API_INTERNAL_URL` first (used in single-VPS Docker mode as `http://api:3001/api/v1`) and fall back to `NEXT_PUBLIC_API_URL` (used on Vercel).
2. **Conditional Next.js Output (`apps/web/next.config.ts`)**
   - When `VERCEL="1"`, Next.js uses Vercel's native build output.
   - Otherwise (`output: "standalone"`), Next.js emits a minimal self-contained `server.js` bundle for `apps/web/Dockerfile`.
3. **301 Slug Redirect Continuity (`apps/web/src/middleware.ts`)**
   - Requests to `/blog/:slug` and `/category/:slug` query `/api/v1/redirects`. Renamed slugs emit a true HTTP `301` redirect to preserve search rankings.
4. **Proxy-Aware Rate Limiting (`apps/api/src/main.ts` & `app.module.ts`)**
   - `TRUST_PROXY="loopback, uniquelocal"` lets Express extract client IPs from `X-Forwarded-For` behind Nginx.
   - Global rate limit is `100 requests / 60s` per client IP.
5. **Cross-Origin Media Delivery**
   - Helmet is configured with `crossOriginResourcePolicy: { policy: 'cross-origin' }` so `www.walletbriefly.com` and Next's `/_next/image` optimizer can load images from `api.walletbriefly.com/uploads/*`.

---

## 4. Application Modules, Routes & Business Rules

### Public Routes (`apps/web/src/app/(public)/`)

| Path | Description |
| --- | --- |
| `/` | Homepage with featured hero article, paginated feed, and category navigation |
| `/blog/[slug]` | Article page with generated Table of Contents, read time, JSON-LD `Article` schema, and related posts |
| `/category/[slug]` | Category archive with custom SEO metadata and pagination |
| `/about`, `/contact`, `/privacy-policy`, `/terms` | Editorial transparency, YMYL, and AdSense policy pages |
| `/sitemap.xml`, `/robots.txt`, `/ads.txt` | Search engine & publisher verification endpoints |
| `/search` | Planned public search placeholder |

### Admin Portal Routes (`apps/web/src/app/admin/`)

| Path | Role Access | Capabilities |
| --- | --- | --- |
| `/admin/login` | Public (Staff) | Email + password login returning JWT |
| `/admin` | `BLOGGER`, `SUPER_ADMIN` | Dashboard overview |
| `/admin/posts`, `/new`, `/[id]` | `BLOGGER`, `SUPER_ADMIN` | Create, edit (TipTap), publish/unpublish, SEO fields, delete |
| `/admin/categories` | `BLOGGER`, `SUPER_ADMIN` | CRUD categories, descriptions, and SEO metadata |
| `/admin/media` | `BLOGGER`, `SUPER_ADMIN` | Upload images/PDFs (up to 10 MB default / 25 MB proxy cap), copy URLs, delete unused assets |
| `/admin/users` | `SUPER_ADMIN` only | Create/edit staff accounts, toggle `ACTIVE`/`INACTIVE`, enforce last Super Admin protection |
| `/admin/settings` | `SUPER_ADMIN` only | Branding & Theme Studio: site name, colors/presets, logo, favicon, social image, default SEO |

### Core Business Rules Enforced in Code

- **BR-001 (Draft Privacy)**: Public endpoints return `PUBLISHED` posts only; drafts return `404` and internal fields (`source`) are stripped.
- **BR-002 (Category Requirement)**: Publishing a post requires at least one assigned category. Categories attached to published posts cannot be deleted.
- **BR-004 (Super Admin Safety)**: The last active `SUPER_ADMIN` cannot be deleted or deactivated.
- **Media Referential Integrity**: Media used as a published post's featured image cannot be deleted until detached.
- **HTML Sanitization**: All rich-text post HTML is sanitized server-side via `sanitize-html` before persistence.

### Article images and AI agent handoff

Plan one featured cover per article. Use a distinct image that depicts the article's main topic and reads clearly in a small card. Prefer a landscape crop near 16:10, around 1440 × 900 pixels, with the subject near the center. Use an optimized JPEG or WebP. Use original artwork, generated images, or images with publication rights. Keep small text, logos, and watermarks out of the cover. The December 8, 2026 refresh used eight distinct editorial still lifes and verified all eight live article covers and share previews.

#### Add a cover to a scheduled draft

1. Prepare the image before the reviewer approves the article. The current AI drafting workflow writes and researches the article. The reviewed cover comes from a Gmail attachment. The publisher can technically publish without one, so confirm the cover in the queue before approving an article that needs an image.
2. Reply to the **latest review email** from the Gmail account that received it. Attach exactly one JPEG, PNG, or WebP up to **5 MiB** using the file attachment button. A pasted inline image or forwarded message does not set the cover. The image workflow polls every five minutes.
3. Open the draft in [Editorial Queue](https://www.walletbriefly.com/admin/editorial) and verify the image preview. The API stores a private WebP, advances the revision, and clears any earlier approval and publication slot. Use the new review email for another replacement.
4. After both reviewers receive the current revision, an authorized reviewer approves it for an available **8 a.m. or 8 p.m. Asia/Colombo** slot. When the article publishes, the publisher saves the approved image as its featured media. [Editorial automation runbook](./operations/editorial-automation.md#schedule-and-editorial-review)

#### Replace a cover on a published article

1. Open the article under Posts. Select or upload the replacement under **Featured image**, then click **Save**. For an authorized API update, upload the file to `POST /api/v1/admin/media` as multipart field `file`. Set only `featuredImageId` with `PUT /api/v1/admin/posts/:id`. [Admin API](./api/admin-api.md)
2. Save the old featured media ID before a replacement, especially for a batch. Match each new image to the article slug and confirm the new file loads. Keep the old media available so you can restore the prior ID if needed.
3. Check the canonical article and its listing card. Verify that the public API returns the expected `featuredImageUrl`, the image loads, and the article's Open Graph, Twitter, and Article structured data use that image. The featured image is the cover on the homepage and category cards and in the article header.

#### If the drafting agent or image provider changes

- Keep the new agent's output tied to the same editorial draft. Use the title and angle for an image brief that specifies the subject, framing, and crop. Keep the filename based on the article slug. For example, a debt payoff comparison can use two stacks of blocks with two unbranded credit cards on a neutral desk.
- For a future automatic cover feature, generate the candidate before the first review email and stage it privately with the draft. Reuse the [existing image validation](../apps/api/src/editorial/editorial-image.ts). Tie retries to the same draft and revision, and keep subsequent Gmail replacements available.
- Keep scheduled publishing behind the current revision's two delivery records and a staff approval. If generation fails for an article that needs an image, leave the draft in review and use the Gmail attachment path. A system-enforced cover requirement needs explicit API checks and tests for both approval and scheduled publication.
- Before deploying a replacement agent, verify the flow in staging from a private draft through reviewer delivery, image replacement, reapproval, and scheduled publication. Check that a duplicate or stale reply leaves the current cover intact and that the approved cover appears on the published page. [Editorial workflow](./workflows/ai-auto-posting.md) · [Verification runbook](./operations/editorial-automation.md#check-before-activation)

---

## 5. Release Workflow: Git Push & Server Sync

`https://github.com/Udayanzoysa/autoblog.git` (`main`) is the single source of truth.

```mermaid
flowchart TD
  Dev["Local Machine\ngit push origin main"] --> GH["GitHub (origin/main)"]
  GH -->|"Webhook (automatic)"| V["Vercel builds apps/web\nLive at www.walletbriefly.com"]
  GH -->|"./scripts/deploy.ps1\nor ssh + ./scripts/sync-server.sh"| S["Contabo VPS (/opt/autoblog)\ngit fetch & reset --hard origin/main\ndocker compose up -d --build --wait"]
```

### Standard Release Steps

1. **Commit and push locally**:
   ```powershell
   git status
   git add -A
   git commit -m "feat: describe your change"
   git push origin main
   ```
   - **Frontend (`apps/web`)**: Vercel detects the push to `main` and deploys `https://www.walletbriefly.com` automatically.

2. **Sync the Contabo backend (`84.247.138.71`)** — choose either option:

   - **Option A — From your Windows machine (one command)**:
     ```powershell
     ./scripts/deploy.ps1
     ```
     This connects to `root@84.247.138.71`, syncs `/opt/autoblog` with `origin/main`, and uses the Nginx override. The API applies migrations and reports health when it can reach PostgreSQL.

   - **Option B — Directly on the server**:
     ```bash
     ssh root@84.247.138.71
     cd /opt/autoblog
     ./scripts/sync-server.sh
     ```

> [!IMPORTANT]
> Never pass `-Seed` on an existing production database. Seeding is strictly for brand-new empty installations.

---

## 6. Server Operations Runbooks

### Quick Command Reference (on `84.247.138.71`)

```bash
cd /opt/autoblog
alias dc='docker compose -f deploy/docker-compose.contabo.yml -f deploy/docker-compose.contabo.nginx.yml --env-file deploy/.env'
```

| Operation | Command |
| --- | --- |
| Check container health | `dc ps` |
| Tail API logs | `dc logs -f --tail=100 api` |
| Check Nginx TLS configuration | `sudo nginx -t` |
| Check Git sync state | `git status && git log -n 3 --oneline` |
| Sync latest `origin/main` & rebuild API | `./scripts/sync-server.sh` |
| Restart API without rebuild | `dc restart api` |
| Check public API health | `curl -fsS https://api.walletbriefly.com/api/v1/health` |
| Run pending Prisma migrations manually | `dc exec api npx prisma migrate deploy` |
| Open interactive PostgreSQL shell | `dc exec postgres psql -U autoblog -d autoblog` |
| Inspect Docker disk usage | `docker system df` |

> [!CAUTION]
> Use the named WalletBriefly containers when diagnosing storage on the shared VPS. Keep PostgreSQL, uploads, and n8n volumes during a restart or rebuild.

### Production Environment Variables (`/opt/autoblog/deploy/.env`)

Stored exclusively on the server (`chmod 600`):

| Variable | Production Value / Purpose |
| --- | --- |
| `FRONTEND_URL` | `https://www.walletbriefly.com` (configures API `CORS_ORIGIN`) |
| `API_HOST` | `api.walletbriefly.com` (`STORAGE_PUBLIC_URL` hostname) |
| `PUBLIC_URL` | `https://www.walletbriefly.com` (shared Compose interpolation) |
| `POSTGRES_USER` / `POSTGRES_DB` | `autoblog` |
| `POSTGRES_PASSWORD` | Strong random hex secret (server-only) |
| `JWT_SECRET` | 96-char random hex secret (server-only) |
| `JWT_EXPIRES_IN` | `24h` |
| `MAX_UPLOAD_SIZE_MB` | `10` |

### Adding a Database Migration

1. Locally: edit `apps/api/prisma/schema.prisma` and run `npm run db:migrate` to generate a new SQL migration folder under `apps/api/prisma/migrations/`.
2. Commit the migration folder and push to `origin/main`.
3. Run `./scripts/deploy.ps1` (or `./scripts/sync-server.sh` on the VPS). When `autoblog-api` starts, its CMD runs `npx prisma migrate deploy` automatically before launching NestJS.

---

## 7. Backup, Restore & Disaster Recovery

### Manual On-Demand Backup (Run before risky changes)

```bash
ssh root@84.247.138.71
mkdir -p /root/backups
cd /opt/autoblog

# 1. Custom-format compressed PostgreSQL dump
docker compose -f deploy/docker-compose.contabo.yml --env-file deploy/.env \
  exec -T postgres pg_dump -U autoblog -Fc autoblog \
  > /root/backups/autoblog-db-$(date +%F-%H%M).dump

# 2. Uploaded media archive
docker run --rm \
  -v autoblog_storage_data:/data:ro \
  -v /root/backups:/out \
  alpine tar czf /out/autoblog-uploads-$(date +%F-%H%M).tgz -C /data .
```

### Automated Nightly Database Backup (Cron)

Configure this PostgreSQL backup on `84.247.138.71` if a scheduled backup is needed. Create `/root/backups` first.

```cron
0 3 * * * cd /opt/autoblog && docker compose -f deploy/docker-compose.contabo.yml --env-file deploy/.env exec -T postgres pg_dump -U autoblog -Fc autoblog > /root/backups/autoblog-$(date +\%F).dump && find /root/backups -name 'autoblog-*.dump' -mtime +14 -delete
```

### Restore Procedure

```bash
cd /opt/autoblog

# Restore PostgreSQL dump
docker compose -f deploy/docker-compose.contabo.yml --env-file deploy/.env \
  exec -T postgres pg_restore -U autoblog -d autoblog --clean --if-exists \
  < /root/backups/autoblog-YYYY-MM-DD.dump

# Restore uploaded media volume
docker run --rm \
  -v autoblog_storage_data:/data \
  -v /root/backups:/in:ro \
  alpine sh -c "rm -rf /data/* && tar xzf /in/autoblog-uploads-YYYY-MM-DD.tgz -C /data"
```

---

## 8. Incident Playbooks & Troubleshooting FAQ

### Playbook 1: `api.walletbriefly.com` returns 502 Bad Gateway or Timeouts
1. Run `ssh root@84.247.138.71` and `cd /opt/autoblog`.
2. Check container states: `docker compose -f deploy/docker-compose.contabo.yml --env-file deploy/.env ps`.
3. Inspect API logs: `docker logs --tail 100 autoblog-api`.
   - **Failed migration?** Fix schema/migration issue or restore pre-deploy DB dump.
   - **Postgres connection error?** Verify `autoblog-postgres` is `(healthy)` and `deploy/.env` has no stray Windows `\r` characters (`sed -i 's/\r$//' /opt/autoblog/deploy/.env`).

### Playbook 2: Admin Portal Shows CORS or Network Errors on Login / Save
1. Confirm you are signing in from `https://www.walletbriefly.com/admin/login` (not a random preview URL).
2. Check `/opt/autoblog/deploy/.env` on the VPS: `FRONTEND_URL` must equal `https://www.walletbriefly.com` (no trailing slash).
3. Recreate API container if `.env` changed:
   ```bash
   docker compose -f deploy/docker-compose.contabo.yml -f deploy/docker-compose.contabo.nginx.yml --env-file deploy/.env up -d api
   ```

### Playbook 3: Uploaded Images Fail to Load or `/_next/image` Returns 400
1. Test direct asset URL: `curl -I https://api.walletbriefly.com/uploads/<key>`.
2. Ensure Vercel's `NEXT_PUBLIC_API_URL` is `https://api.walletbriefly.com/api/v1` (`next.config.ts` derives `images.remotePatterns` from `NEXT_PUBLIC_API_URL` at build time). Redeploy Vercel if changed.
3. For older posts still pointing to `http://77.216.165.57/uploads/`, run the SQL URL migration in [vercel-contabo.md](./operations/vercel-contabo.md#4-update-saved-media-urls).

### Playbook 4: Recovering or Resetting Super Admin Access
- Check initial seeded credentials on the VPS:
  ```bash
  grep -E '^(ADMIN_EMAIL|ADMIN_PASSWORD)=' /opt/autoblog/deploy/.env
  ```
- Or reset an admin's password hash directly via Nest/Node inside `autoblog-api`:
  ```bash
  docker exec autoblog-api node -e '
    const bcrypt = require("bcrypt");
    bcrypt.hash("NewStrongPassword123!", 12).then(h => console.log(h));
  '
  ```
  Then update `password_hash` for that email in `psql` (`UPDATE users SET password_hash = '<hash>' WHERE email = '...';`).

### Playbook 5: Rolling Back a Bad Backend Release
```bash
ssh root@84.247.138.71
cd /opt/autoblog
git log --oneline -n 5
git checkout <last-good-commit-sha>
docker compose -f deploy/docker-compose.contabo.yml -f deploy/docker-compose.contabo.nginx.yml --env-file deploy/.env up -d --build --wait postgres api
```
*(Remember to return to `main` via `./scripts/sync-server.sh` once a fix is pushed.)*

### Playbook 6: Emergency Fallback to Single-VPS Hosting (Without Vercel)
To serve both the Next.js website and the API directly from a dedicated Contabo VPS, reserve a host with ports 80 and 443 available for Caddy.
1. Point the domain's `A` record to that VPS.
2. Update `/opt/autoblog/deploy/.env` (`PUBLIC_URL=https://www.walletbriefly.com`, `SITE_ADDRESS=www.walletbriefly.com`).
3. Run:
   ```bash
   cd /opt/autoblog
   docker compose -f deploy/docker-compose.prod.yml --env-file deploy/.env up -d --build --wait
   ```
   See [server-deployment-guide.md](./operations/server-deployment-guide.md) for full details.
