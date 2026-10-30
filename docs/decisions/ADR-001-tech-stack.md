# ADR-001: Next.js + NestJS + PostgreSQL Stack

## Status

Accepted

## Date

2026-07-27

## Context

AutoBlog requires a high-performance, SEO-optimized tech blog with a secure admin backend, relational data storage, and clean separation between public frontend and API backend.

## Decision

Use the following stack for Phase 1:

| Layer | Technology |
|---|---|
| Frontend | Next.js (App Router), TypeScript, Tailwind CSS |
| Backend | NestJS, TypeScript |
| Database | PostgreSQL 14+ |
| Auth | JWT + Passport.js |
| ORM | Prisma (finalized in [ADR-004](./ADR-004-prisma-orm.md)) |

## Alternatives Considered

- **Next.js full-stack (API routes only)** — Rejected: harder to scale admin API separately; NestJS provides better module structure for complex backend
- **Express.js backend** — Rejected: NestJS provides built-in guards, modules, DI, and better structure for team development
- **MongoDB** — Rejected: relational data (posts, categories, users) fits PostgreSQL better
- **MySQL** — Rejected: PostgreSQL preferred for full-text search path and JSONB audit logs

## Consequences

### Positive

- Next.js SSR/SSG ideal for SEO requirements
- NestJS modular architecture maps cleanly to domain modules
- PostgreSQL supports future full-text search and audit JSONB
- TypeScript across full stack reduces context switching

### Negative

- Two separate apps to deploy and maintain

## Related Files

- `docs/architecture/system-overview.md`
- `docs/architecture/backend-architecture.md`
- `docs/architecture/frontend-architecture.md`
