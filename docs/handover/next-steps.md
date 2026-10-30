# Next Steps

## Nothing Is Blocked

The database is running, migrated, and seeded (including TechDiscourse demo
posts and site settings). Start working with:

```bash
npm run db:up      # start the portable PostgreSQL instance
npm run dev:api    # terminal 1
npm run dev:web    # terminal 2
```

Sign in at http://localhost:3000/admin/login with the `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `apps/api/.env`.

If the API is on a non-default port (e.g. `3002`), set `PORT` / `CORS_ORIGIN` for
the API and `NEXT_PUBLIC_API_URL` for the web app to match. Re-seed with the same
`PORT` (or `STORAGE_PUBLIC_URL`) so demo media URLs point at the running API.

## Completed

- Milestone 0 — scaffolding (monorepo, NestJS, Next.js)
- Milestone 1 — Prisma schema and migration, `AuthModule`, `UsersModule`, admin login and shell
- Milestone 2 — `CategoriesModule` and `BlogPostsModule` backends
- Milestone 3 — public website, SEO, and the admin UI for posts and categories
- Milestone 4 — Media (backend + UI) and Users admin UI
- Milestone 5 — Site Settings, public TechDiscourse redesign, demo seed posts

## Immediate (Recommended Order)

### Step 1: Search
- `SearchModule` using PostgreSQL full-text search, published posts only (BR-008)
- Wire the existing header search input and replace the `/search` stub with real results

### Step 2: Supporting Modules
- `AdvertisementsModule` with sidebar and banner slots (replace or sit beside settings widgets)
- `BackupModule` using `pg_dump` with secure download links, plus `/admin/backup`
- Extend `AuditLogService` to ads and backup actions (posts, users, media, and logins are covered)
- Optional: PDF/attachment embeds from the media library in TipTap

### Step 3: Quality and Deployment
- Unit tests for services, e2e tests for the auth and posts flows
- Revisit public page caching: it is deliberately disabled today, so add
  on-demand invalidation from the API before turning it back on
- Production deployment configuration

## Phase 2 (Do Not Start Yet)

- Redis + BullMQ setup
- AI Agent module and content quality pipeline
- Author persona system
- RSS ingestion
- S3 storage adapter

## Related Documents

- [current-implementation-state.md](./current-implementation-state.md)
- [ai-context.md](./ai-context.md)
- [../changelog/current-status.md](../changelog/current-status.md)
