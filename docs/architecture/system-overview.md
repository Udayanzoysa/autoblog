# System Overview

## Status

Planned — not implemented.

## Purpose

AutoBlog is a three-tier web application: Next.js frontend, NestJS API, PostgreSQL database, with local file storage for media.

## High-Level Diagram

```mermaid
flowchart TB
    subgraph Clients
        PR[Public Reader]
        SA[Super Admin / Blogger]
    end

    subgraph apps_web["apps/web — Next.js"]
        PP[Public Pages SSR/SSG]
        AP[Admin Portal /admin]
    end

    subgraph apps_api["apps/api — NestJS"]
        AUTH[AuthModule]
        USR[UsersModule]
        POST[BlogPostsModule]
        CAT[CategoriesModule]
        MED[MediaModule]
        SRH[SearchModule]
        ADS[AdvertisementsModule]
        BKP[BackupModule]
        AUD[AuditLogsModule]
        STR[StorageService]
    end

    subgraph Data
        PG[(PostgreSQL)]
        LS[Local File Storage]
    end

    PR --> PP
    SA --> AP
    PP --> POST
    PP --> CAT
    PP --> SRH
    PP --> ADS
    AP --> AUTH
    AP --> POST
    AP --> CAT
    AP --> MED
    AP --> ADS
    AP --> USR
    AP --> BKP

    AUTH --> PG
    USR --> PG
    POST --> PG
    CAT --> PG
    MED --> STR
    ADS --> PG
    BKP --> PG
    AUD --> PG
    SRH --> PG
    STR --> LS
```

## Component Summary

| Component | Technology | Responsibility |
|---|---|---|
| Public Website | Next.js | Read articles, search, categories, ads, SEO |
| Admin Portal | Next.js `/admin/*` | Content and system management |
| REST API | NestJS | Business logic, auth, data access |
| Database | PostgreSQL | Persistent relational data |
| Storage | Local filesystem | Images and attachments (Phase 1) |

## Module Dependency Order

Implement backend modules in this order:

```text
1. AuthModule        → depends on UsersModule (User entity)
2. UsersModule       → base entity
3. CategoriesModule  → independent
4. BlogPostsModule   → depends on Categories, Users, Media
5. MediaModule       → depends on StorageService, Users
6. SearchModule      → depends on BlogPosts
7. AdvertisementsModule → independent
8. BackupModule      → depends on PostgreSQL connection
9. AuditLogsModule   → cross-cutting, used by other modules
```

## Communication Patterns

| Flow | Pattern |
|---|---|
| Public read | Next.js SSR/SSG → NestJS public API → PostgreSQL |
| Admin write | Next.js client → NestJS admin API (JWT) → PostgreSQL |
| Media upload | Admin UI → NestJS multipart → StorageService → filesystem |
| Search | Next.js → NestJS search endpoint → PostgreSQL (ILIKE or FTS) |
| Backup | Admin UI → NestJS backup endpoint → pg_dump → download |

## Phase 2 Additions (AI Agent — Specified)

- **AiAgentModule** — topic config, cluster generation, schedules
- Redis + BullMQ for background generation jobs
- NestJS cron scheduler for automated publishing
- OpenAI / Gemini provider abstraction
- Admin review queue (optional)
- RSS ingestion worker (optional)

See [ai-architecture.md](./ai-architecture.md) and [../modules/ai-agent.md](../modules/ai-agent.md).

## Related Documents

- [backend-architecture.md](./backend-architecture.md)
- [frontend-architecture.md](./frontend-architecture.md)
- [database-architecture.md](./database-architecture.md)
- [storage-architecture.md](./storage-architecture.md)
- [security-architecture.md](./security-architecture.md)
