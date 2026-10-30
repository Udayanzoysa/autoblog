# Module: Public Website

## Status

Implemented TechDiscourse redesign with site-settings-driven theme. Header search
is a UI stub until the Search module; newsletter/partner widgets are copy-only
placeholders (no email/jobs backends). Ad slots still wait on Advertisements.

## Purpose

Public-facing Next.js site for reading tech blog articles without registration.

## Public Pages

All pages live in the `(public)` route group under `apps/web/src/app`, which
supplies the shared header and footer. Admin routes sit outside the group and
therefore never inherit the public chrome.

| Page | Path | Rendering | Status |
|---|---|---|---|
| Homepage | `/` | Server-rendered per request | Done — featured hero + Latest Discourse grid + sidebar |
| Article Detail | `/blog/[slug]` | Server-rendered per request | Done — hero, TOC, related, sidebar |
| Category Listing | `/category/[slug]` | Server-rendered per request | Done — card grid + sidebar |
| Search Results | `/search?q=` | Stub page | Blocked on the Search module |
| 404 | `not-found.tsx` | Static | Done |

### Why every page is rendered per request

Content is read with `cache: 'no-store'`. A time-based cache kept serving posts
that had just been unpublished or deleted, which breaks BR-001. The API is
co-located, so refetching is cheap. Caching should only return alongside
on-demand invalidation triggered by the API on publish, unpublish, and delete.

## Layout Structure

```text
┌──────────────────────────────────────────────────────────┐
│ Header — brand/logo | category nav | search stub | theme │
├────────────────────────────────────┬─────────────────────┤
│ Main (hero / cards / article)      │ Sidebar             │
│                                    │  newsletter (stub)  │
│                                    │  trending tags      │
│                                    │  partner CTA        │
│                                    │  trending posts     │
├────────────────────────────────────┴─────────────────────┤
│ Footer — brand, blurb, discourse + ecosystem columns     │
└──────────────────────────────────────────────────────────┘
```

Mobile: hamburger nav, single-column stack (sidebar below main), full-bleed hero.

## Theme and Brand

- Defaults come from the `SiteSettings` singleton (`GET /api/v1/settings`).
- CSS variables on the public shell: `--bg`, `--surface`, `--text`, `--muted`,
  `--accent`, `--button-radius`.
- Admin configures theme mode (`DARK` | `LIGHT` | `SYSTEM`), palette, button
  style/radius, logo, and sidebar/footer copy at `/admin/settings`.
- Visitor moon toggle flips `data-appearance` and persists in `localStorage`
  (`td-appearance`). Light mode uses a derived light palette while keeping the
  admin accent.
- Fonts: **Syne** (display) + **DM Sans** (body) via `next/font` in the root layout.

## Key Components

Implemented components live in `apps/web/src/components/public`.

| Component | Responsibility | Status |
|---|---|---|
| `SiteHeader` | Brand/logo, category nav, search stub, theme toggle, mobile menu | Done |
| `SiteFooter` | Brand, blurb, category/ecosystem columns, social links | Done |
| `FeaturedHero` | Homepage lead article with image and CTA | Done |
| `PostCard` | Thumbnail, category, date, excerpt, author initials | Done |
| `Sidebar` | Newsletter/tags/partner/trending widgets from settings | Done |
| `ArticleToc` | Client TOC from article `h2` headings | Done |
| `Pagination` | Previous/next links; page 1 omits the query string | Done |
| `ThemeToggle` | Visitor light/dark preference | Done |
| Search results | Real search | Blocked on the Search module |
| Ad slots | Sidebar/banner ads | Blocked on the Advertisements module |

Article bodies are rendered from stored HTML and styled by `.article-content` in
`globals.css`, whose selectors mirror the sanitizer whitelist. Read time is
estimated from stripped HTML word count (no DB field).

## UX Requirements

- Clean typography optimized for long-form reading
- Comfortable line length in the article column
- Responsive on mobile, tablet, desktop
- Fast page loads (NFR-PERF-001)
- No login prompts for reading content

## Data Sources

All data fetched from NestJS public API:

- `GET /api/v1/settings`
- `GET /api/v1/posts`
- `GET /api/v1/posts/:slug`
- `GET /api/v1/categories`
- `GET /api/v1/categories/:slug/posts`
- `GET /api/v1/search?q=` — not yet
- `GET /api/v1/ads/:slot` — not yet

## Related Documents

- [blog-posts.md](./blog-posts.md)
- [categories.md](./categories.md)
- [search.md](./search.md)
- [advertisements.md](./advertisements.md)
- [seo.md](./seo.md)
- [../workflows/public-reading.md](../workflows/public-reading.md)

## Acceptance Criteria

- [x] Homepage displays published articles (hero + grid)
- [x] Article pages render full content
- [x] Category filtering works
- [ ] Search works from header — stub only until Search module
- [x] Responsive on all device sizes
- [x] No authentication required to read
- [x] Drafts and unpublished posts return 404 (BR-001)
- [x] Brand/theme editable in admin and reflected on the public site
