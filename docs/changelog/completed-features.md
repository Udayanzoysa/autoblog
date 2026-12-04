# Completed Features

## Editorial automation implemented and verified locally

- [x] Three importable n8n workflows for current web research, Gmail review delivery, and Gmail image replies.
- [x] Private drafts in PostgreSQL, revision-specific review, delivery records, and approval in the WalletBriefly admin portal.
- [x] A scheduled publisher for 08:00 and 20:00 Asia/Colombo with exact-revision checks, one article per slot, and a bounded recovery window.
- [x] Local migration, API end-to-end test, Next.js production build, and mock workflow checks. Production activation is tracked in [current status](./current-status.md).

## Phase 1 Completed

### Milestone 0 — Scaffolding

- [x] npm workspaces monorepo (`apps/api`, `apps/web`)
- [x] Root `README.md`, `.gitignore`, `.env.example`
- [x] `docker-compose.yml` with PostgreSQL 16
- [x] NestJS API scaffolded with strict TypeScript
- [x] Next.js app scaffolded with Tailwind CSS and the App Router
- [x] Git repository initialized

### Milestone 1 — Database and Authentication

- [x] Prisma schema with 9 models and 6 enums
- [x] Prisma 7 driver adapter setup (`prisma.config.ts` + `@prisma/adapter-pg`)
- [x] Seed script for the Super Admin and four default categories
- [x] `PrismaService` with lifecycle-managed connections
- [x] `AuthModule` — login, logout, profile, JWT strategy, role guard
- [x] Timing-safe login that does not reveal whether an email is registered
- [x] Rate limiting of 5 login attempts per minute per IP (BR-009)
- [x] `UsersModule` — full CRUD with last-Super-Admin protection (BR-004)
- [x] `AuditLogService` recording login success and failure
- [x] Global exception filter producing the documented error shape
- [x] Health endpoint reporting database connectivity
- [x] Admin login page with error handling
- [x] Protected admin layout with token verification and sidebar navigation

### Milestone 1 — Verification

- [x] Portable PostgreSQL 16 running on port 5433 (`scripts/pg.mjs`)
- [x] Migration `20260727225819_init` applied — 8 tables, 6 enums
- [x] Seed executed — Super Admin plus four categories
- [x] Health endpoint confirms database connectivity
- [x] Login issues a valid JWT; `/auth/me` returns the profile
- [x] Wrong password and unknown email return identical 401 responses
- [x] Protected routes reject requests without a token
- [x] `passwordHash` never present in a response body
- [x] BR-009 rate limit enforced — 6th attempt in a minute returns 429
- [x] Audit trail records login success and failure
- [x] All three web routes render

### Milestone 2 — Categories and Blog Posts (Backend)

- [x] `CategoriesModule` — admin CRUD plus public list and slug lookup
- [x] Slug auto-generation shared by categories and posts (`common/utils/slug.ts`)
- [x] Category deletion blocked while published posts use it (`409 CATEGORY_IN_USE`)
- [x] `publishedPostCount` on every category response
- [x] `BlogPostsModule` — admin CRUD, publish/unpublish, pagination, filtering, search
- [x] Public post list and detail, with `GET /categories/:slug/posts`
- [x] HTML sanitization of editor content on write (`sanitize-html`)
- [x] Audit entries for post creation, publication, and deletion

### Milestone 2 — Verification

- [x] Publishing without a category rejected with a `categoryIds` detail (BR-002)
- [x] `publishedAt` set on first publish and preserved afterwards
- [x] `<script>` stripped from content; `target` links gain `rel="noopener noreferrer"`
- [x] Draft requested by public slug returns 404 (BR-001)
- [x] `source` absent from public responses (BR-AI-007)
- [x] Duplicate slug returns `409 SLUG_CONFLICT` (BR-003)
- [x] Deleting an in-use category returns `409 CATEGORY_IN_USE`

### Milestone 3 — Public Website and Admin UI

- [x] Public route group `(public)` with shared header and footer
- [x] Homepage listing published posts, paginated nine per page
- [x] Article page at `/blog/[slug]` with full content rendering
- [x] Category pages at `/category/[slug]` with their own pagination
- [x] Per-article metadata — title, description, canonical, OpenGraph, Twitter card
- [x] JSON-LD `Article` schema, identical for every post regardless of source (BR-AI-013)
- [x] `sitemap.xml` covering the homepage, categories, and every published post
- [x] `robots.txt` disallowing `/admin` and advertising the sitemap
- [x] Article typography styles matching the API's sanitizer whitelist
- [x] Public 404 and error boundaries
- [x] Admin dashboard with live published, draft, and category counts
- [x] Admin categories page — create, edit, delete, with in-use errors surfaced
- [x] Admin posts list — status filter, search, pagination, publish/unpublish/delete
- [x] Admin post editor with TipTap, covering formatting, headings, lists, quotes,
      code, links, images, and highlights
- [x] Publish guard in the editor requiring at least one category (BR-002)

### Milestone 3 — Verification

- [x] Draft article returns 404 on the public site (BR-001)
- [x] Publishing makes the post appear on the homepage immediately
- [x] Unpublishing removes it from the homepage and the article URL immediately
- [x] `<script>` in post content never reaches the rendered page
- [x] JSON-LD, canonical link, and custom meta description present on article pages
- [x] Category page and sitemap both list the published article
- [x] `robots.txt` disallows `/admin`
- [x] `tsc --noEmit` and ESLint both clean across the web app

### Milestone 4 — Users UI and Media (Backend + Frontend)

- [x] `StorageModule` with `LocalStorageAdapter` and Phase-2 S3 stub (ADR-003)
- [x] `MediaModule` — multipart upload, list/filter, delete, public `/uploads` serving
- [x] `MEDIA_IN_USE` when deleting an asset featured on a published post
- [x] Audit entries for `MEDIA_UPLOADED`, `MEDIA_DELETED`, `USER_CREATED`, `USER_DELETED`
- [x] Admin media library at `/admin/media`
- [x] Admin users page at `/admin/users` (Super Admin only)
- [x] Featured image picker in the post editor
- [x] TipTap Image button opens the media library picker

### Milestone 4 — Verification

- [x] Create / deactivate / delete blogger via API; `passwordHash` absent
- [x] Last Super Admin demotion/deactivation returns `409 LAST_ADMIN`
- [x] Image upload returns a public `/uploads/images/...` URL that serves 200
- [x] Invalid MIME returns `415 INVALID_FILE_TYPE`
- [x] Delete blocked with `409 MEDIA_IN_USE` while featured on a published post
- [x] `/admin/users` and `/admin/media` render 200

### Milestone 5 — Public Redesign and Site Settings

- [x] `SiteSettings` singleton model, migration, and TechDiscourse seed defaults
- [x] Public `GET /settings` and Super Admin `GET/PUT /admin/settings`
- [x] Seed of 8 demo published posts with featured images and rich HTML
- [x] Admin `/admin/settings` — brand, colors, buttons, sidebar widgets, footer
- [x] Public redesign: dark theme tokens, Syne + DM Sans, featured hero, card grid, sidebar
- [x] Article layout with hero image, breadcrumbs, TOC, related posts, sidebar widgets
- [x] Mobile hamburger nav and single-column stack; visitor theme toggle (`localStorage`)
- [x] Header search input stubs to `/search` until the Search module ships

### Milestone 5 — Verification

- [x] Seed produces homepage hero + cards with `/uploads` thumbnails
- [x] Changing accent/site name in admin appears on the public site after refresh
- [x] Category and article pages share the redesigned chrome
- [x] Publish/unpublish visibility (BR-001) unchanged

### Milestone 6 — Google-friendly SEO

- [x] SEO fields on `SiteSettings`, `Category`, `BlogPost` + `SlugRedirect` model
- [x] Admin Homepage SEO (title/description/keywords/OG image) with SERP preview
- [x] Category and post editor SEO fields via shared `SeoFields`
- [x] Public `GET /redirects` and 301 handling on renamed post/category slugs
- [x] `generateMetadata` + JSON-LD for home, category, and article (incl. `dateModified`)
- [x] Sitemap `lastModified` from category `updatedAt` / post `publishedAt`

## Documentation Completed

- [x] Full SRS v1.2 (`docs/SRS.md`)
- [x] Project wiki structure and module map
- [x] Architecture documentation
- [x] Module specifications (16 modules)
- [x] API documentation
- [x] Database schema design
- [x] Workflow documentation
- [x] ADRs (5 decisions)
- [x] AI handover context

---

Update this file as features are implemented and verified.
