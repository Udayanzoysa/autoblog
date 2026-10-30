# Module: Blog Posts (Manual Blog Management)

## Status

Backend implemented and verified. Rich text editor and admin UI pending.

## Purpose

**Manual Blog Management Module** — human-authored content creation via rich text editor with custom slugs, Draft/Published status, categories, and media/attachments.

## Dual System Context

This module is **System 1** of the Dual System Architecture. AI-generated posts (System 2) use the same `blog_posts` table with `source = AI_GENERATED`.

| Field | Manual Post | AI Post |
|---|---|---|
| source | `MANUAL` | `AI_GENERATED` |
| authorId | Admin/Blogger user | System or configured user |
| content | Rich text editor | LLM output |

## Scope

| In Scope (Phase 1) | Out of Scope |
|---|---|
| Full CRUD for admin | AI generation (Phase 2 — see ai-agent.md) |
| Rich text WYSIWYG editor | Content versioning |
| Custom URL slugs | Scheduled manual publish (Phase 2) |
| Draft / Published status toggle | |
| H1/H2/H3, images, links, highlights | |
| Attachment feeds | |
| Featured image assignment | |
| Category assignment | |
| SEO meta overrides | |

## Rich Text Editor Requirements

| Capability | FR ID |
|---|---|
| H1, H2, H3 headings | FR-POST-009 |
| Inline image embed (media library) | FR-POST-013 |
| Hyperlinks | FR-POST-009 |
| Text highlighting | FR-POST-009 |
| Attachment feeds | FR-POST-014 |
| Custom slug field | FR-POST-011 |
| Draft ↔ Published toggle | FR-POST-012 |

**Recommended editor libraries:** TipTap, Lexical, or Quill (decide at implementation — create ADR).

## Backend Files

```text
apps/api/src/blog-posts/
├── blog-posts.module.ts
├── blog-posts.controller.ts               # /admin/posts
├── public-blog-posts.controller.ts        # /posts
├── public-category-posts.controller.ts    # /categories/:slug/posts
├── blog-posts.service.ts
└── dto/
    ├── create-blog-post.dto.ts
    ├── update-blog-post.dto.ts
    ├── list-posts-query.dto.ts
    └── blog-post-response.dto.ts
```

## API Endpoints

### Public

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/posts` | List published posts (paginated) |
| GET | `/api/v1/posts/:slug` | Get published post by slug |

### Admin

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/admin/posts` | List all posts (all statuses) |
| POST | `/api/v1/admin/posts` | Create manual post |
| GET | `/api/v1/admin/posts/:id` | Get post by ID |
| PUT | `/api/v1/admin/posts/:id` | Update post |
| DELETE | `/api/v1/admin/posts/:id` | Delete post |
| PATCH | `/api/v1/admin/posts/:id/publish` | Publish post |
| PATCH | `/api/v1/admin/posts/:id/unpublish` | Unpublish to draft |

## Post Entity Fields

| Field | Type | Required | Notes |
|---|---|---|---|
| id | UUID | auto | |
| title | string | yes | |
| slug | string | yes | Unique, custom or auto-generated |
| excerpt | text | yes | |
| content | text | yes | HTML from rich text editor |
| status | enum | yes | DRAFT, PUBLISHED, ARCHIVED |
| source | enum | yes | MANUAL, AI_GENERATED |
| authorId | UUID FK | yes | → User |
| featuredImageId | UUID FK | no | → MediaAsset |
| publishedAt | timestamp | no | Set on publish |
| metaTitle | string | no | SEO override |
| metaDescription | string | no | SEO override |
| createdAt | timestamp | auto | |
| updatedAt | timestamp | auto | |

## Business Rules

| Rule | Implementation |
|---|---|
| BR-001 — only PUBLISHED posts are public | Public queries filter on `status`; an unpublished slug returns **404**, not 403, so draft titles stay private |
| BR-002 — published posts need ≥ 1 category | Enforced on create, update, and publish; returns `400 VALIDATION_ERROR` with a `categoryIds` detail |
| BR-003 — unique slugs | Unique DB constraint plus a service check returning `409 SLUG_CONFLICT` |
| BR-AI-007 — no AI markers in public output | Public DTOs omit `source` entirely |
| Auto-generate slug from title | `slugify()`; an explicit `slug` always wins (FR-POST-011) |
| `publishedAt` set on publish | Set on **first** publish only, then preserved — re-publishing keeps the original date |
| Manual posts are `source = MANUAL` | Set by the service; not accepted from the request body |

## Content Sanitization (NFR-SEC-006)

Editor HTML is sanitized on **write**, not on render, so no code path can serve
unsanitized markup and the stored value is always safe. `common/utils/sanitize-content.ts`
holds the whitelist: headings, formatting, links, images, lists, quotes, code,
and tables. `data:` URLs are rejected so an SVG payload cannot smuggle script
into an `<img>`, and any link with a `target` gains `rel="noopener noreferrer"`.

`excerpt` is stripped to plain text.

## Unpublishing

`unpublish` returns a post to DRAFT but deliberately leaves `publishedAt` intact,
so a temporarily withdrawn post keeps its original publication date.

## Frontend Pages

| Page | Path |
|---|---|
| Homepage listing | `/` |
| Article detail | `/blog/[slug]` |
| Admin post list | `/admin/posts` |
| Admin post editor | `/admin/posts/new`, `/admin/posts/[id]/edit` |

## Workflow

See [../workflows/post-creation.md](../workflows/post-creation.md).

## Related Documents

- [admin.md](./admin.md)
- [ai-agent.md](./ai-agent.md)
- [categories.md](./categories.md)
- [media.md](./media.md)
- [seo.md](./seo.md)

## Acceptance Criteria

- [x] Custom slug field with uniqueness validation
- [x] Draft/Published toggle works correctly
- [x] Draft posts not visible on public site
- [x] Published manual posts appear in listings
- [x] `source = MANUAL` set on all manually created posts
- [ ] Rich text editor with H1/H2/H3, images, links, highlights, attachments
- [ ] Published posts appear in search (Search module not built)
- [ ] Featured image selection (Media module not built)
