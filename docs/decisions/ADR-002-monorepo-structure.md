# ADR-002: Monorepo Structure

## Status

Accepted

## Date

2026-07-27

## Context

AutoBlog has a Next.js frontend and NestJS backend that share types and constants. Need a clear repository structure for development, deployment, and AI agent navigation.

## Decision

Use a monorepo with separate apps:

```text
autoblog/
├── apps/
│   ├── web/          # Next.js
│   └── api/          # NestJS
├── packages/
│   └── shared/       # Shared types (optional, add when needed)
├── docs/
├── storage/
└── docker-compose.yml
```

Package manager: npm workspaces or pnpm workspaces (decide at scaffold).

## Alternatives Considered

- **Separate repositories** — Rejected: harder to keep docs, types, and deployments in sync
- **Single Next.js app with API routes** — Rejected: see ADR-001
- **Turborepo** — Optional future enhancement; start with simple workspaces

## Consequences

### Positive

- Single clone for full project context
- Shared types between frontend and backend
- Unified documentation in `docs/`
- AI agents can navigate entire project from one repo

### Negative

- Slightly more complex initial setup
- Need clear boundaries to prevent business logic leaking into frontend

## Related Files

- `docs/handover/ai-context.md`
- `docs/architecture/system-overview.md`
