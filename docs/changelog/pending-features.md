# Pending Features

> Completed work lives in [completed-features.md](./completed-features.md).
> This file lists only what is **not** done.

## Phase 1 — Core Platform

### Infrastructure
- [ ] CI lint and test pipeline

### Backend Modules
- [ ] Search (published posts only)
- [ ] Advertisements (sidebar + banner slots)
- [ ] Backup (pg_dump + download)
- [ ] Audit Logs — extend to ads and backup actions (media + users + posts covered)

### Frontend
- [ ] Working search results — header input stubs to `/search` until Search module
- [ ] Ad slot components — blocked on the Advertisements module (sidebar widgets today are settings-driven placeholders)
- [ ] Admin pages for ads and backup
- [ ] Editor PDF/attachment embeds from the media library

### Testing
- [ ] Auth e2e tests
- [ ] Post CRUD and publish visibility tests
- [ ] Public API returns only published posts

---

## Phase 2 — Deferred

- [ ] AI auto-posting module
- [ ] RSS ingestion module
- [ ] Redis + BullMQ queue workers
- [ ] S3 storage adapter
- [ ] Prompt template management
- [ ] Admin AI review queue

---

See [current-status.md](./current-status.md) for live status.
