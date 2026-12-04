# Implementation Map

## Public site

| Route | Behavior |
| --- | --- |
| `/` | Published article feed with a featured story and pagination |
| `/blog/[slug]` | Published article, table of contents where applicable, related articles, and SEO |
| `/category/[slug]` | Category details and paginated published posts |
| `/about`, `/contact`, `/privacy-policy`, `/terms` | Editorial information and policy pages |
| `/sitemap.xml`, `/robots.txt`, `/ads.txt` | Crawler and publisher entry points |
| `/search` | Placeholder page for planned public search |

The [public route group](../../apps/web/src/app/(public)/) has the page implementations. The [content API client](../../apps/web/src/lib/content-api.ts) reads public content without a persistent fetch cache, so the next request reflects publish and unpublish actions. [SEO helpers](../../apps/web/src/lib/seo.ts) build metadata and structured data. The [redirect middleware](../../apps/web/src/middleware.ts) sends HTTP 301s to renamed article and category URLs.

## Admin portal

| Route | Who can use it | Purpose |
| --- | --- | --- |
| `/admin/login` | Staff with an active account | Sign in |
| `/admin` | Blogger and Super Admin | Editorial dashboard |
| `/admin/posts`, `/admin/posts/new`, `/admin/posts/[id]` | Blogger and Super Admin | Filter, edit, publish, unpublish, and delete posts |
| `/admin/editorial` | Active staff on the editorial reviewer list | Review, revise, and schedule private n8n drafts |
| `/admin/categories` | Blogger and Super Admin | Manage categories and category SEO |
| `/admin/media` | Blogger and Super Admin | Upload, browse, and delete assets |
| `/admin/users` | Super Admin | Manage staff accounts |
| `/admin/settings` | Super Admin | Configure branding, theme, layout widgets, and SEO defaults |

The [admin route group](../../apps/web/src/app/admin/) and [admin API client](../../apps/web/src/lib/admin-api.ts) implement the portal. The browser stores the JWT locally and validates the session with `/auth/me` on load. The API checks that the user is still active on each authenticated request. Bloggers share access to the editorial resources. The [REST API reference](../api/overview.md) lists the role gates.

## Editorial and data rules

| Area | Behavior | Source |
| --- | --- | --- |
| Public visibility | Public post queries return published content only. A draft or missing slug returns 404. Public post responses omit the internal `source` field. | [Post service](../../apps/api/src/blog-posts/blog-posts.service.ts) |
| Publishing | A post must have at least one category to publish. Unpublishing returns it to draft, and republication preserves the first `publishedAt`. | [Post service](../../apps/api/src/blog-posts/blog-posts.service.ts) |
| Scheduled publishing | The latest editorial revision needs both review deliveries and one authenticated reviewer approval for an 08:00 or 20:00 Asia/Colombo slot. | [Editorial automation runbook](../operations/editorial-automation.md) |
| Rich text | The API sanitizes editor HTML before saving. | [Content sanitizer](../../apps/api/src/common/utils/sanitize-content.ts) |
| Categories and URLs | Post and category slugs are unique within their entity type. Explicit renames record redirects. A category used by a published post cannot be deleted. | [Schema](../../apps/api/prisma/schema.prisma), [category service](../../apps/api/src/categories/categories.service.ts), [redirect service](../../apps/api/src/slug-redirects/slug-redirects.service.ts) |
| Media | The API accepts supported image formats and PDF. Files get generated storage keys. A file used as the featured image of a published post is protected from deletion. | [Media service](../../apps/api/src/media/media.service.ts), [storage service](../../apps/api/src/storage/storage.service.ts) |
| Site settings | The settings service reads or creates the row with key `default`. It can reference media for the logo, favicon, and social preview image. | [Settings service](../../apps/api/src/site-settings/site-settings.service.ts) |
| Audit logs | Internal records cover login outcomes and selected changes to posts, users, and media. | [Audit service](../../apps/api/src/audit-logs/audit-log.service.ts) |

See [database migrations](../database/migrations.md) for schema changes, the [testing guide](../development/testing-guide.md) for verification commands, and [current status](../changelog/current-status.md) for open work.
