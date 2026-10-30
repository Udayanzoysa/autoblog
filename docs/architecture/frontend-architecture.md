# Frontend Architecture

## Status

Implemented, except the pages that depend on the Search, Advertisements,
Media, and Backup modules.

## Framework

**Next.js 16** (App Router) with TypeScript and Tailwind CSS v4.

Next.js 16 changed several APIs relative to earlier versions. The ones that
matter here: `params` and `searchParams` are Promises and must be awaited,
Turbopack is the default, and `fetch` is **not** cached unless asked. Consult
`node_modules/next/dist/docs/` rather than relying on older Next.js knowledge.

## Directory Structure

```text
apps/web/
├── src/
│   ├── app/
│   │   ├── layout.tsx                  # Root layout, fonts, metadataBase
│   │   ├── globals.css                 # Tailwind + .article-content styles
│   │   ├── sitemap.ts
│   │   ├── robots.ts
│   │   ├── (public)/                   # Route group: public chrome
│   │   │   ├── layout.tsx              # SiteHeader + SiteFooter
│   │   │   ├── page.tsx                # Homepage
│   │   │   ├── error.tsx
│   │   │   ├── not-found.tsx
│   │   │   ├── blog/[slug]/page.tsx    # Article detail
│   │   │   └── category/[slug]/page.tsx
│   │   └── admin/                      # Outside the group: no public chrome
│   │       ├── login/page.tsx
│   │       └── (protected)/            # Route group: auth required
│   │           ├── layout.tsx          # AuthProvider + AdminShell
│   │           ├── page.tsx            # Dashboard
│   │           ├── posts/
│   │           │   ├── page.tsx        # List
│   │           │   ├── new/page.tsx
│   │           │   └── [id]/page.tsx   # Editor
│   │           └── categories/page.tsx
│   ├── components/
│   │   ├── public/                     # SiteHeader, SiteFooter, PostCard, Pagination
│   │   └── admin/                      # AdminShell, AuthProvider, RichTextEditor,
│   │                                   # PostEditorForm, shared ui primitives
│   └── lib/
│       ├── api-client.ts               # fetch wrapper + ApiError
│       ├── content-api.ts              # Public API reads (server components)
│       ├── admin-api.ts                # Admin API reads/writes (client, bearer token)
│       └── auth.ts                     # Token storage and session helpers
├── public/
└── package.json
```

The `(public)` and `(protected)` route groups exist so that layout applies to
the right pages without affecting URLs: admin pages must not inherit the public
header and footer, and the login page must not require authentication.

## Rendering Strategy

| Page | Strategy | Reason |
|---|---|---|
| Homepage | Server-rendered per request | Must reflect publish state immediately |
| Article detail | Server-rendered per request | SEO, and must 404 the moment a post is unpublished |
| Category pages | Server-rendered per request | Same as the homepage |
| Search results | Not built | Blocked on the Search module |
| Admin pages | Client-side | Authenticated, no SEO needed, token lives in `localStorage` |
| Sitemap / robots | Generated per request from the API | Must not list withdrawn posts |

### Caching

Public reads use `cache: 'no-store'`. An earlier attempt at `revalidate: 60`
kept serving posts after they were unpublished or deleted, which violates
BR-001. Since the API is co-located, refetching costs little.

Reintroducing caching requires on-demand invalidation — the API calling a
revalidation route on publish, unpublish, and delete — rather than a timer.

## Public Layout Components

```text
┌─────────────────────────────────────────┐
│ Header (Logo, Nav, Categories, Search)  │
├──────────────────────┬──────────────────┤
│                      │                  │
│   Main Content       │  Sidebar         │
│   (Article/List)     │  - Categories    │
│                      │  - Ad Slot       │
│                      │                  │
├──────────────────────┴──────────────────┤
│ Banner Ad Slot                          │
├─────────────────────────────────────────┤
│ Footer                                  │
└─────────────────────────────────────────┘
```

## Admin Portal

- `AuthProvider` in the `(protected)` layout verifies the stored token against
  `/auth/me` before rendering anything, so an expired or revoked token cannot
  show the portal shell
- Redirects to `/admin/login` when the token is missing or rejected
- Same Next.js app, under the `/admin` prefix
- API calls include `Authorization: Bearer <token>`

Authentication is client-side because the token lives in `localStorage`, which
the server cannot read. Moving to an httpOnly cookie would allow server-side
guards and is worth revisiting before production.

## SEO Integration

- `generateMetadata` on article and category pages
- Per-article OpenGraph and Twitter tags, canonical URLs
- JSON-LD `Article` rendered as a plain `<script type="application/ld+json">`,
  with `<` escaped to `\u003c` to prevent injection through post fields
- `sitemap.ts` pages through the published posts API
- `robots.ts` disallows `/admin`

## API Client

Three layers, split by trust boundary:

| File | Runs on | Purpose |
|---|---|---|
| `lib/api-client.ts` | Both | `fetch` wrapper; turns error bodies into `ApiError` |
| `lib/content-api.ts` | Server | Public reads; maps 404 to `null` for `notFound()` |
| `lib/admin-api.ts` | Client | Admin reads and writes, with the bearer token attached |

`content-api.ts` is server-only so the public site never ships an API base URL
or request logic to the browser; `admin-api.ts` is client-side because it needs
the token from `localStorage`.

## Related Documents

- [../modules/public-website.md](../modules/public-website.md)
- [../modules/admin.md](../modules/admin.md)
- [../modules/seo.md](../modules/seo.md)
