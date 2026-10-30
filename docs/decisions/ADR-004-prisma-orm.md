# ADR-004: Prisma as ORM

## Status

Accepted

## Date

2026-07-27

## Context

ADR-001 selected PostgreSQL and NestJS but left the ORM choice open between TypeORM and Prisma. The backend needs schema management, migrations, type-safe queries, and protection against SQL injection (NFR-SEC-007).

## Decision

Use **Prisma** as the ORM for `apps/api`.

- Schema defined in `apps/api/prisma/schema.prisma`
- Migrations via `prisma migrate dev` / `prisma migrate deploy`
- Generated `PrismaClient` injected through a NestJS `PrismaService`
- Seed script at `apps/api/prisma/seed.ts`

## Alternatives Considered

- **TypeORM** — More idiomatic with NestJS decorators and DI, but migration generation is less reliable and the query builder is weaker on type safety
- **Drizzle** — Lightweight and type-safe, but smaller ecosystem and less mature NestJS integration
- **Raw SQL with pg** — Full control, but no migration tooling and higher SQL injection risk

## Consequences

### Positive

- End-to-end type safety from schema to query results, supporting TypeScript strict mode
- Declarative schema file doubles as living database documentation
- Reliable migration generation and drift detection
- Parameterized queries by default satisfy NFR-SEC-007

### Negative

- Prisma is not decorator-based, so entities live outside the NestJS module structure
- Requires a `PrismaService` wrapper for lifecycle management and DI
- Generated client must be regenerated after every schema change (`prisma generate`)

## Related Files

- `apps/api/prisma/schema.prisma`
- `apps/api/src/prisma/prisma.service.ts`
- `docs/database/migrations.md`
- `docs/decisions/ADR-001-tech-stack.md`
