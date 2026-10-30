# AutoBlog Project Wiki

This folder is the **permanent source of project knowledge** for AutoBlog. Any developer or AI assistant should read this wiki before implementing features.

> **Status:** SRS v1.2 documented. Milestones 0–1 implemented and verified — database migrated and seeded, authentication and admin login working end to end. See [handover/current-implementation-state.md](./handover/current-implementation-state.md).

---

## Dual System Architecture

| System | Phase | Module Doc |
|---|---|---|
| **Manual Blog Management** | 1 | [modules/blog-posts.md](./modules/blog-posts.md) |
| **AI Agent & Auto-Posting** | 2 | [modules/ai-agent.md](./modules/ai-agent.md) |

## Start Here (AI & Developers)

Read these files in order:

1. [handover/ai-context.md](./handover/ai-context.md) — Quick project context for new AI sessions
2. [changelog/current-status.md](./changelog/current-status.md) — What is done, in progress, and pending
3. [project-overview.md](./project-overview.md) — Product scope and goals
4. [SRS.md](./SRS.md) — Full Software Requirements Specification (ISO/IEC/IEEE 29148)

---

## Module Map (Phase 1)

| Module | Doc | Phase | Status |
|---|---|---|---|
| Authentication | [modules/authentication.md](./modules/authentication.md) | 1 | Implemented |
| Users | [modules/users.md](./modules/users.md) | 1 | Backend implemented |
| Blog Posts | [modules/blog-posts.md](./modules/blog-posts.md) | 1 | Planned |
| Categories | [modules/categories.md](./modules/categories.md) | 1 | Planned |
| Media | [modules/media.md](./modules/media.md) | 1 | Planned |
| Search | [modules/search.md](./modules/search.md) | 1 | Planned |
| Advertisements | [modules/advertisements.md](./modules/advertisements.md) | 1 | Planned |
| Backup | [modules/backup.md](./modules/backup.md) | 1 | Planned |
| Admin Portal | [modules/admin.md](./modules/admin.md) | 1 | Planned |
| Public Website | [modules/public-website.md](./modules/public-website.md) | 1 | Planned |
| Audit Logs | [modules/audit-logs.md](./modules/audit-logs.md) | 1 | Planned |
| SEO | [modules/seo.md](./modules/seo.md) | 1 | Planned |

### Phase 2 (AI Agent — Specified)

| Module | Doc | Phase | Status |
|---|---|---|---|
| AI Agent & Auto-Posting | [modules/ai-agent.md](./modules/ai-agent.md) | 2 | Specified |
| Content Quality (Human-Like) | [modules/content-quality.md](./modules/content-quality.md) | 2 | Specified |
| RSS Ingestion | [modules/rss-ingestion.md](./modules/rss-ingestion.md) | 2 | Planned |

---

## Wiki Structure

```text
docs/
├── README.md                          ← You are here
├── SRS.md                             ← Full requirements specification
├── project-overview.md
├── architecture/
│   ├── system-overview.md
│   ├── backend-architecture.md
│   ├── frontend-architecture.md
│   ├── database-architecture.md
│   ├── storage-architecture.md
│   ├── deployment-architecture.md
│   ├── security-architecture.md
│   ├── ai-architecture.md             ← Phase 2 planned
│   └── queue-and-workers.md           ← Phase 2 planned
├── requirements/
│   ├── functional-requirements.md
│   ├── non-functional-requirements.md
│   ├── business-rules.md
│   └── acceptance-criteria.md
├── modules/                           ← One doc per module (see map above)
├── api/
│   ├── overview.md
│   ├── public-api.md
│   ├── admin-api.md
│   ├── authentication-api.md
│   └── error-codes.md
├── database/
│   ├── schema-overview.md
│   ├── tables.md
│   ├── relationships.md
│   ├── indexes.md
│   └── migrations.md
├── workflows/
│   ├── public-reading.md
│   ├── admin-login.md
│   ├── post-creation.md
│   ├── media-upload.md
│   ├── database-backup.md
│   └── ai-auto-posting.md             ← Phase 2 planned
├── decisions/
│   ├── README.md
│   ├── ADR-001-tech-stack.md
│   ├── ADR-002-monorepo-structure.md
│   └── ADR-003-local-storage-with-s3-abstraction.md
├── development/
│   ├── local-setup.md
│   ├── environment-variables.md
│   ├── coding-standards.md
│   ├── git-workflow.md
│   ├── testing-guide.md
│   └── common-commands.md
├── operations/
│   ├── deployment.md
│   ├── monitoring.md
│   └── backup-and-restore.md
├── changelog/
│   ├── current-status.md
│   ├── completed-features.md
│   ├── pending-features.md
│   ├── known-issues.md
│   └── session-log.md
└── handover/
    ├── ai-context.md
    ├── current-implementation-state.md
    ├── next-steps.md
    └── important-warnings.md
```

---

## Mandatory Wiki Behaviour

For every development task:

1. Read `handover/ai-context.md` and `changelog/current-status.md`
2. Read the relevant module and architecture docs
3. Inspect existing source code before creating new code
4. Follow existing architecture and naming conventions
5. Update module docs, API docs, and database docs after implementation
6. Update `changelog/current-status.md` and append to `session-log.md`
7. Create an ADR for important architectural decisions
8. Update `handover/ai-context.md` when project state changes

A feature is **not complete** until both code and documentation are updated.

---

## Not Applicable to AutoBlog Phase 1

The following areas from generic templates are **not used** in Phase 1:

- Mobile application architecture
- Payment processing
- Notifications (email/WhatsApp)
- Astrology / PDF generation
- Customer registration for readers
- Webhook APIs (except future Phase 2 integrations)

These are intentionally omitted to avoid confusion.
