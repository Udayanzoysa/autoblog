# Developer and AI Handover

AutoBlog is an npm-workspaces project with a Next.js public site and admin portal, a NestJS REST API, and a PostgreSQL database. WalletBriefly is the public brand and supports manual and review-gated scheduled publishing.

## Where to begin

1. Read the [knowledge base](../README.md) and [current status](../changelog/current-status.md).
2. Use the [implementation map](./current-implementation-state.md) to find the code for the workflow you need.
3. Check [local setup](../development/local-setup.md) for service commands and clean checkout requirements.
4. For frontend work, read the [web workspace guidance](../../apps/web/AGENTS.md).
5. For article covers or a change to the drafting agent, read the [article images and AI agent handoff](../KNOWLEDGE_BASE.md#article-images-and-ai-agent-handoff).

## Implementation boundaries

- The API owns validation, permissions, and editorial state. The Next.js public pages read through the public API, and the admin UI sends a bearer token to protected endpoints.
- Preserve published-only public reads and the category requirement for publication. Post content is sanitized on write. Changes to a published post or category slug go through the existing redirect service.
- Keep `DATABASE_URL` in [Prisma CLI config](../../apps/api/prisma.config.ts) and use the existing Prisma driver adapter at runtime. Add a new migration when changing the schema.
- Use the storage service for media. Local storage is functional and S3 is a stub. PostgreSQL stores media metadata while the filesystem holds the actual files.
- Review [open work](./next-steps.md) for incomplete features. [Phase 2 AI workflows](../architecture/ai-architecture.md) are design references.

Update the relevant knowledge base pages when behavior changes. See [project history](../changelog/session-log.md) for earlier milestones.
