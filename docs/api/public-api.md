# Public API

## Status

Posts, Categories, and Site Settings implemented. Search and Advertisements designed only.

## Posts

### GET /api/v1/posts

List published posts, newest first.

**Query:** `page` (default 1), `limit` (default 10, max 50), `category` (slug)

**Response 200:**

```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Getting Started with Next.js",
      "slug": "getting-started-with-nextjs",
      "excerpt": "A beginner guide...",
      "featuredImageUrl": "/uploads/images/...",
      "categories": [{ "id": "uuid", "name": "Software", "slug": "software" }],
      "author": { "name": "Admin" },
      "publishedAt": "2026-07-01T00:00:00Z"
    }
  ],
  "meta": { "total": 25, "page": 1, "limit": 10, "totalPages": 3 }
}
```

`categories` is an array because posts are many-to-many with categories via
`post_categories`. `source` is never present in public responses (BR-AI-007).

### GET /api/v1/posts/:slug

Get single published post by slug.

**Response 200:** The summary fields above plus `content`, `metaTitle`,
`metaDescription`, `metaKeywords` (string[]), and `updatedAt` (for
`dateModified` in JSON-LD).

**Response 404:** Post not found **or not published** — drafts are indistinguishable from missing posts (BR-001).

---

## Categories

### GET /api/v1/categories

List all categories, alphabetically. Each includes `publishedPostCount`,
optional SEO fields (`metaTitle`, `metaDescription`, `metaKeywords`), and
`updatedAt`.

### GET /api/v1/categories/:slug

Get category by slug. **404** when unknown.

### GET /api/v1/categories/:slug/posts

Published posts in the category, paginated like `GET /posts`. Returns **404**
for an unknown category rather than an empty list.

---

## Site Settings

### GET /api/v1/settings

Public singleton brand/theme/sidebar/SEO configuration. No auth.

**Response 200:** `{ "data": { "siteName", "tagline", "logoUrl", "faviconUrl", "ogImageUrl", "logoMediaId", "faviconMediaId", "ogImageMediaId", "metaTitle", "metaDescription", "metaKeywords", "themeMode", "accentColor", "backgroundColor", "surfaceColor", "textColor", "mutedTextColor", "buttonStyle", "buttonRadius", "newsletterTitle", "newsletterBlurb", "trendingTags", "partnerTitle", "partnerBody", "partnerCta", "partnerUrl", "footerBlurb", "socialLinks", "showNewsletter", "showTrendingTags", "showPartnerCard", "showTrendingPosts", "updatedAt" } }`

Admins mutate the same row via `GET/PUT /api/v1/admin/settings` (Super Admin JWT).

---

## Slug redirects

### GET /api/v1/redirects

Resolve an old slug after a rename. Used by the public Next.js site for 301s.

**Query:** `entityType` (`POST` \| `CATEGORY`), `slug` (old slug)

**Response 200:** `{ "data": { "newSlug": "canonical-slug" } }`

**Response 404:** No redirect for that type + slug.

---

## Search

### GET /api/v1/search

**Query:** `q` (required, min 2 chars), `page`, `limit`, `category`

See [../modules/search.md](../modules/search.md).

---

## Advertisements

### GET /api/v1/ads/:slot

Get active ad for slot (`sidebar` or `banner`).

**Response 200:**

```json
{
  "data": {
    "id": "uuid",
    "slot": "sidebar",
    "content": "<div>...</div>",
    "imageUrl": null,
    "linkUrl": "https://..."
  }
}
```

**Response 204:** No active ad for slot.

---

## Health

### GET /api/v1/health

**Response 200:**

```json
{ "status": "ok", "database": "connected", "timestamp": "..." }
```
