# Current Implementation State

## Last Updated

2026-08-08

## Summary

Milestones 0–5 are implemented and **verified against a running stack**: scaffolding, auth, Categories/Blog Posts, Media, Users admin UI, Site Settings, and the TechDiscourse public redesign with demo seed content. An author can sign in, tune brand/theme, publish posts with images, and see them on the redesigned public site. What remains for Phase 1 is search, advertisements, and backup.

The local database is a portable PostgreSQL 16 instance on **port 5433**, not Docker — see [../changelog/known-issues.md](../changelog/known-issues.md).

## What Exists

| Item | Path | Status |
|---|---|---|
| Full SRS | `docs/SRS.md` | Complete |
| Project wiki | `docs/` | Complete |
| ADRs | `docs/decisions/` | 5 decisions recorded |
| npm workspaces monorepo | `package.json` | Working |
| Portable PostgreSQL 16 | `.postgres/` (gitignored) | Running on port 5433 |
| Database control script | `scripts/pg.mjs` | `setup`, `start`, `stop`, `status` |
| PostgreSQL compose file | `docker-compose.yml` | Maintained but unusable here (no WSL 2) |
| NestJS API | `apps/api/` | Builds, lints clean, running |
| Next.js web app | `apps/web/` | Builds, lints clean, running |
| Prisma schema (+ SiteSettings) | `apps/api/prisma/schema.prisma` | Migrated |
| Initial migration | `apps/api/prisma/migrations/20260727225819_init/` | Applied |
| Seed script | `apps/api/prisma/seed.ts` | Executed |

## Implemented Modules

| Module | Backend | Frontend | Tests |
|---|---|---|---|
| Prisma / database | `src/prisma/` | — | Not started |
| Authentication | `src/auth/` | `/admin/login` | Not started |
| Users | `src/users/` | `/admin/users` | Not started |
| Categories | `src/categories/` | `/admin/categories` | Not started |
| Blog Posts | `src/blog-posts/` | `/admin/posts`, `/admin/posts/new`, `/admin/posts/[id]` | Not started |
| Media | `src/media/` + `src/storage/` | `/admin/media`, MediaPicker | Not started |
| Site Settings | `src/site-settings/` | `/admin/settings` | Not started |
| Audit Logs (logins, posts, users, media) | `src/audit-logs/` | — | Not started |
| Health check | `src/health/` | — | e2e smoke test |
| Admin shell + auth guard | — | `src/components/admin/` | Not started |
| Rich text editor (TipTap) | — | `src/components/admin/RichTextEditor.tsx` | Not started |
| Public website (TechDiscourse redesign) | — | `src/app/(public)/`, `src/components/public/` | Not started |
| SEO | `src/slug-redirects/` | `middleware.ts`, `sitemap.ts`, `robots.ts`, `lib/seo.ts`, admin `SeoFields` | Done |

### Web app layout

| Path | Purpose |
|---|---|
| `src/app/(public)/` | Public route group — shared header/footer, home, article, category |
| `src/app/admin/` | Admin portal, outside the public group so it has no public chrome |
| `src/components/public/` | `SiteHeader`, `SiteFooter`, `PostCard`, `Pagination` |
| `src/components/admin/` | Admin shell, auth provider, editor, shared UI primitives |
| `src/lib/content-api.ts` | Server-side reads of the public API |
| `src/lib/admin-api.ts` | Token-authenticated reads and writes of the admin API |

## Not Yet Implemented

| Module | Status |
|---|---|
| Search | Not started — no search UI either |
| Advertisements | Schema only — no slot components or public sidebar |
| Backup | Schema only |
| AI Agent (Phase 2) | Specified, not started |

## Working Endpoints

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/api/v1/health` | Public | Reports database connectivity |
| POST | `/api/v1/auth/login` | Public | Rate limited to 5/min per IP |
| POST | `/api/v1/auth/logout` | JWT | Client-side token clear |
| GET | `/api/v1/auth/me` | JWT | Current user profile |
| GET/POST | `/api/v1/admin/users` | Super Admin | List and create |
| GET/PUT/DELETE | `/api/v1/admin/users/:id` | Super Admin | Read, update, delete |
| GET | `/api/v1/categories` | Public | Includes `publishedPostCount` |
| GET | `/api/v1/categories/:slug` | Public | 404 when unknown |
| GET | `/api/v1/categories/:slug/posts` | Public | Paginated published posts |
| GET | `/api/v1/posts` | Public | Paginated; `category` filter |
| GET | `/api/v1/posts/:slug` | Public | Published only (BR-001) |
| GET/POST | `/api/v1/admin/categories` | JWT | List and create |
| GET/PUT/DELETE | `/api/v1/admin/categories/:id` | JWT | Delete blocked while in use |
| GET/POST | `/api/v1/admin/posts` | JWT | All statuses; `status`, `category`, `search` filters |
| GET/PUT/DELETE | `/api/v1/admin/posts/:id` | JWT | Read, update, delete |
| PATCH | `/api/v1/admin/posts/:id/publish` | JWT | Requires ≥ 1 category (BR-002) |
| PATCH | `/api/v1/admin/posts/:id/unpublish` | JWT | Returns to DRAFT, keeps `publishedAt` |

## Working Web Routes

| Path | Auth | Notes |
|---|---|---|
| `/` | Public | Paginated list of published posts, nine per page |
| `/blog/[slug]` | Public | Full article, SEO metadata, JSON-LD; 404 unless published |
| `/category/[slug]` | Public | Posts in the category, paginated |
| `/sitemap.xml` | Public | Homepage, categories, and every published post |
| `/robots.txt` | Public | Disallows `/admin`, points at the sitemap |
| `/admin/login` | Public | Stores the JWT client-side |
| `/admin` | JWT | Dashboard with published, draft, and category counts |
| `/admin/posts` | JWT | Status filter, search, pagination, publish/unpublish/delete |
| `/admin/posts/new` | JWT | Editor for a new post |
| `/admin/posts/[id]` | JWT | Editor for an existing post |
| `/admin/categories` | JWT | Create, edit, delete |

## Verified Behaviour

Confirmed by live request against the running API and web app:

- Health endpoint reports `database: connected`
- Login issues a JWT for the seeded Super Admin
- Wrong password and unknown email return byte-identical 401 responses
- Protected routes reject requests without a token
- `passwordHash` never appears in a response body
- The 6th login attempt within a minute returns 429 (BR-009)
- `audit_logs` records `LOGIN_SUCCESS` and `LOGIN_FAILED`; throttled requests are correctly absent
- Publishing without a category returns 400 with a `categoryIds` detail (BR-002)
- `publishedAt` is set on first publish and preserved on re-publish
- `<script>` is stripped from post content on write; `target` links gain `rel="noopener noreferrer"`
- A draft fetched by its public slug returns 404 (BR-001)
- `source` is absent from public post responses (BR-AI-007)
- A duplicate post slug returns 409 `SLUG_CONFLICT` (BR-003)
- Deleting a category used by a published post returns 409 `CATEGORY_IN_USE`
- A draft article opened on the public site returns 404
- Publishing a post makes it appear on the homepage on the next request
- Unpublishing removes it from both the homepage and its article URL immediately
- A `<script>` in post content never reaches the rendered page
- Article pages carry a unique title, custom meta description, and canonical link
- Article pages emit JSON-LD `Article`, identical regardless of source (BR-AI-013)
- `sitemap.xml` lists the published article and its category
- `robots.txt` disallows `/admin`
- `tsc --noEmit` and ESLint are both clean across `apps/web`

## Getting Running

```bash
npm run db:up      # start the portable database
npm run dev:api    # terminal 1
npm run dev:web    # terminal 2
```

On a fresh clone, run `node scripts/pg.mjs setup` first.

## Related Documents

- [ai-context.md](./ai-context.md)
- [next-steps.md](./next-steps.md)
- [../changelog/current-status.md](../changelog/current-status.md)
