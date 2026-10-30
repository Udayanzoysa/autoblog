# Project Overview

## Product Name

**AutoBlog** — Modern Tech Blog Platform

## Purpose

Build a high-performance, SEO-optimized tech blog where readers can browse and read technology articles without mandatory registration, while a Master Super Admin manages all content, media, users, ads, and system backups through a secure admin portal.

## Current Phase

**Phase 1** — Manual Blog Management Module (core platform)  
**Phase 2** — AI Agent & Automated Auto-Posting Module (specified in SRS v1.1)

## Dual System Architecture

| System | Phase | Description |
|---|---|---|
| **Manual Blog Management** | 1 | Rich text editor, custom slugs, Draft/Published, categories, media |
| **AI Agent & Auto-Posting** | 2 | Topic config, cluster generation (5+ posts), cron scheduler, LLM workers |

Both systems publish to the same PostgreSQL `blog_posts` table.

## Technology Stack

| Layer | Technology |
|---|---|
| Public Frontend | Next.js (SSR/SSG), TypeScript, Tailwind CSS |
| Admin UI | Next.js (protected `/admin/*` routes) |
| Backend API | NestJS, TypeScript |
| Database | PostgreSQL 14+ |
| ORM | TypeORM or Prisma (decision pending — see ADR-001) |
| Authentication | JWT + Passport.js |
| Storage (Phase 1) | Local filesystem with S3-ready abstraction |
| Storage (Phase 2+) | AWS S3 migration path |

## User Roles

| Role | Access |
|---|---|
| Public Reader | Read published posts, search, browse categories, view ads — no login required |
| Master Super Admin | Full CRUD on posts, categories, media, users, ads, backups |
| Blogger / Internal User | Create/edit own content (optional sub-role, scoped by Super Admin) |

## Core Features (Phase 1)

- Responsive, distraction-free reading experience
- SEO: dynamic meta tags, OG tags, clean URLs, sitemap
- Category navigation (Software, Hardware, AI, Gadgets, extensible)
- Real-time search across published posts
- Sidebar and banner advertisement slots
- Secure admin portal with JWT authentication
- Blog post CRUD with draft/publish workflow
- Category and media management
- Internal user management
- Admin-triggered PostgreSQL backup and download
- Complete `docs/` project wiki

## Repository Structure (Planned)

```text
autoblog/
├── apps/
│   ├── web/                  # Next.js — public site + admin portal
│   └── api/                  # NestJS — REST API
├── packages/
│   └── shared/               # Shared types and constants (optional)
├── docs/                     # This wiki
├── storage/                  # Local uploads (gitignored)
├── docker-compose.yml
├── .env.example
└── README.md
```

## Key Documents

| Document | Path |
|---|---|
| Full SRS | [SRS.md](./SRS.md) |
| AI Handover | [handover/ai-context.md](./handover/ai-context.md) |
| Current Status | [changelog/current-status.md](./changelog/current-status.md) |
| System Architecture | [architecture/system-overview.md](./architecture/system-overview.md) |
| Module Index | [README.md](./README.md) |

## Implementation Status

| Area | Status |
|---|---|
| Documentation / SRS | Complete (planning) |
| Source code | Not started |
| Database schema | Designed, not migrated |
| API endpoints | Designed, not implemented |
| Frontend | Not started |
| Deployment | Documented, not configured |
