# Module: Categories

## Status

Backend implemented and verified. Admin UI pending.

## Purpose

Organize blog posts into tech categories for navigation and filtering.

## Default Categories (Seed)

| Name | Slug |
|---|---|
| Software | software |
| Hardware | hardware |
| AI | ai |
| Gadgets | gadgets |

## Backend Files

```text
apps/api/src/categories/
├── categories.module.ts
├── categories.controller.ts          # /admin/categories
├── public-categories.controller.ts   # /categories
├── categories.service.ts
└── dto/
    ├── create-category.dto.ts
    ├── update-category.dto.ts
    └── category-response.dto.ts
```

`GET /categories/:slug/posts` is served by the Blog Posts module, since it
returns posts rather than categories.

## API Endpoints

### Public

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/categories` | List all categories |
| GET | `/api/v1/categories/:slug` | Get category by slug |
| GET | `/api/v1/categories/:slug/posts` | Published posts in category |

### Admin

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/admin/categories` | List all |
| POST | `/api/v1/admin/categories` | Create |
| PUT | `/api/v1/admin/categories/:id` | Update |
| DELETE | `/api/v1/admin/categories/:id` | Delete |

## Category Entity Fields

| Field | Type | Required |
|---|---|---|
| id | UUID | auto |
| name | string | yes |
| slug | string | yes, unique |
| description | text | no |
| createdAt | timestamp | auto |
| updatedAt | timestamp | auto |

## Relationships

Many-to-many with BlogPost via the `post_categories` join table.

## Business Rules

| Rule | Implementation |
|---|---|
| Unique slug per category (BR-003) | Unique DB constraint plus a service check returning `409 SLUG_CONFLICT` |
| Slug auto-generated from name | `slugify()` in `common/utils/slug.ts`; an explicit `slug` always wins |
| Renaming does not change the slug | Changing a live URL must be an explicit act, so `update` only alters the slug when one is supplied |
| Cannot delete a category used by published posts | Returns `409 CATEGORY_IN_USE` with the offending count |
| Empty categories show an empty state | `publishedPostCount` is returned on every category response |

Deleting a category cascades its join rows. That is safe for drafts but would
strip the only category from a published post and violate BR-002, which is why
only published usage blocks deletion.

## Response Shape

`publishedPostCount` counts **published** posts only, so public navigation can
hide or flag empty categories without a second request.

## Frontend Pages

| Page | Path |
|---|---|
| Category listing | `/category/[slug]` |
| Admin categories | `/admin/categories` |

## Related Documents

- [blog-posts.md](./blog-posts.md)
- [public-website.md](./public-website.md)

## Acceptance Criteria

- [x] Default categories seeded on first run
- [x] Public category endpoint returns filtered published posts
- [x] Admin can CRUD categories
- [x] Slug uniqueness enforced
- [ ] Admin categories page (`/admin/categories`)
- [ ] Public category page (`/category/[slug]`)
