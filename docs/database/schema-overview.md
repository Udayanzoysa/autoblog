# Database Schema Overview

## Status

The current schema includes Phase 1 core tables, `site_settings`, and `slug_redirects`. The initial migration also creates the advertisements and backup tables for planned application modules. See the [Prisma schema](../../apps/api/prisma/schema.prisma) for the full model definitions.

## Database

PostgreSQL 16

## Entity List

| Entity | Table Name | Module |
|---|---|---|
| User | `users` | Users |
| BlogPost | `blog_posts` | Blog Posts |
| Category | `categories` | Categories |
| PostCategory | `post_categories` | Blog Posts / Categories |
| MediaAsset | `media_assets` | Media |
| SiteSettings | `site_settings` | Site Settings (singleton) |
| SlugRedirect | `slug_redirects` | SEO (post/category rename 301s) |
| Advertisement | `advertisements` | Advertisements |
| BackupLog | `backup_logs` | Backup |
| AuditLog | `audit_logs` | Audit Logs |

SEO columns: `metaTitle` / `metaDescription` / `metaKeywords` on settings,
categories, and posts; `ogImageMediaId` on settings.

## Enums

```sql
-- user_role
SUPER_ADMIN | BLOGGER

-- user_status
ACTIVE | INACTIVE

-- post_status
DRAFT | PUBLISHED | ARCHIVED

-- redirect_entity_type
POST | CATEGORY

-- ad_slot
SIDEBAR | BANNER

-- backup_status
PENDING | COMPLETED | FAILED
```

## Related Documents

- [tables.md](./tables.md)
- [relationships.md](./relationships.md)
- [indexes.md](./indexes.md)
- [migrations.md](./migrations.md)
- [../architecture/database-architecture.md](../architecture/database-architecture.md)
