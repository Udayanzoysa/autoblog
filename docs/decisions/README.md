# Architecture Decision Records (ADR)

This folder contains important technical decisions for AutoBlog.

## Index

| ADR | Title | Status | Date |
|---|---|---|---|
| [ADR-001](./ADR-001-tech-stack.md) | Next.js + NestJS + PostgreSQL Stack | Accepted | 2026-07-27 |
| [ADR-002](./ADR-002-monorepo-structure.md) | Monorepo with apps/web and apps/api | Accepted | 2026-07-27 |
| [ADR-003](./ADR-003-local-storage-with-s3-abstraction.md) | Local Storage with S3 Adapter Abstraction | Accepted | 2026-07-27 |
| [ADR-004](./ADR-004-prisma-orm.md) | Prisma as ORM | Accepted | 2026-07-27 |
| [ADR-005](./ADR-005-tiptap-editor.md) | TipTap as Rich Text Editor | Accepted | 2026-07-27 |

## When to Create an ADR

Create a new ADR when making decisions about:

- Technology selection or changes
- Authentication strategy changes
- Database schema breaking changes
- Storage provider migration
- Introduction of queues/workers
- AI provider selection (Phase 2)
- Deployment infrastructure changes

## ADR Template

See any existing ADR file for the format.

Naming: `ADR-XXX-short-description.md`
