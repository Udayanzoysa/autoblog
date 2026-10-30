# Admin API

## Status

Users, Categories, and Blog Posts implemented. Media, Advertisements, and Backup designed only.

All endpoints require `Authorization: Bearer <jwt>` and appropriate role.

Only Users is restricted to `SUPER_ADMIN`; Categories and Posts are open to any
authenticated admin user, matching the admin sidebar where Users is the sole
Super Admin–only entry.

## Blog Posts

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/admin/posts` | List all posts (all statuses) |
| POST | `/api/v1/admin/posts` | Create post |
| GET | `/api/v1/admin/posts/:id` | Get post by ID |
| PUT | `/api/v1/admin/posts/:id` | Update post |
| DELETE | `/api/v1/admin/posts/:id` | Delete post |
| PATCH | `/api/v1/admin/posts/:id/publish` | Publish |
| PATCH | `/api/v1/admin/posts/:id/unpublish` | Unpublish |

### GET /api/v1/admin/posts

Lists posts of **all** statuses, most recently updated first.

**Query:** `page`, `limit`, `category` (slug), `status` (`DRAFT` | `PUBLISHED` | `ARCHIVED`), `search` (matches title and excerpt)

### POST /api/v1/admin/posts — Request Body

```json
{
  "title": "Article Title",
  "slug": "article-title",
  "excerpt": "Short summary",
  "content": "<p>Full content</p>",
  "status": "DRAFT",
  "categoryIds": ["uuid"],
  "featuredImageId": "uuid",
  "metaTitle": "",
  "metaDescription": "",
  "metaKeywords": ["nextjs", "tutorial"]
}
```

Only `title`, `excerpt`, and `content` are required. `slug` is derived from the
title when omitted, `status` defaults to `DRAFT`, and `authorId` and `source`
are set by the server — they are rejected if supplied.

`metaKeywords` is an optional string array (normalized, max ~10). Changing
`slug` on update records a `SlugRedirect` from the old slug to the new one
(chains are collapsed).

`categoryIds` may be empty while drafting, but publishing without at least one
category returns `400 VALIDATION_ERROR` (BR-002). On update, supplying
`categoryIds` **replaces** the whole set.

---

## Categories

| Method | Endpoint |
|---|---|
| GET | `/api/v1/admin/categories` |
| POST | `/api/v1/admin/categories` |
| PUT | `/api/v1/admin/categories/:id` |
| DELETE | `/api/v1/admin/categories/:id` |

Create/update accept `metaTitle`, `metaDescription`, and `metaKeywords`.
Slug changes record category `SlugRedirect` rows the same way as posts.

---

## Media

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/admin/media` | List media assets (`page`, `limit`, `type=image\|document`, `search`) |
| POST | `/api/v1/admin/media` | Upload (multipart field `file`) |
| GET | `/api/v1/admin/media/:id` | Get metadata |
| DELETE | `/api/v1/admin/media/:id` | Delete (`409 MEDIA_IN_USE` if featured on a published post) |

Public file serving: `GET /uploads/{storageKey}` (outside `/api/v1`).

---

## Advertisements

| Method | Endpoint |
|---|---|
| GET | `/api/v1/admin/ads` |
| POST | `/api/v1/admin/ads` |
| PUT | `/api/v1/admin/ads/:id` |
| DELETE | `/api/v1/admin/ads/:id` |
| PATCH | `/api/v1/admin/ads/:id/toggle` |

---

## Users

| Method | Endpoint | Role |
|---|---|---|
| GET | `/api/v1/admin/users` | SUPER_ADMIN |
| POST | `/api/v1/admin/users` | SUPER_ADMIN |
| GET | `/api/v1/admin/users/:id` | SUPER_ADMIN |
| PUT | `/api/v1/admin/users/:id` | SUPER_ADMIN |
| DELETE | `/api/v1/admin/users/:id` | SUPER_ADMIN |

---

## Site Settings

| Method | Endpoint | Role |
|---|---|---|
| GET | `/api/v1/admin/settings` | SUPER_ADMIN |
| PUT | `/api/v1/admin/settings` | SUPER_ADMIN |

Singleton brand, theme, button, sidebar-widget, footer, and homepage SEO
configuration (`metaTitle`, `metaDescription`, `metaKeywords`,
`ogImageMediaId`). Public read is `GET /api/v1/settings`.

---

## Backup

| Method | Endpoint | Role |
|---|---|---|
| POST | `/api/v1/admin/backup` | SUPER_ADMIN |
| GET | `/api/v1/admin/backup` | SUPER_ADMIN |
| GET | `/api/v1/admin/backup/:id/download` | SUPER_ADMIN |

---

## Module References

| Area | Module Doc |
|---|---|
| Posts | [../modules/blog-posts.md](../modules/blog-posts.md) |
| Categories | [../modules/categories.md](../modules/categories.md) |
| Media | [../modules/media.md](../modules/media.md) |
| Ads | [../modules/advertisements.md](../modules/advertisements.md) |
| Users | [../modules/users.md](../modules/users.md) |
| Backup | [../modules/backup.md](../modules/backup.md) |
