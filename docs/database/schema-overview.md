# Database Schema Overview

## Status

Implemented for Phase 1 core tables plus `site_settings` and `slug_redirects`.
Advertisements and backup tables remain designed-only.

## Database

PostgreSQL 14+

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
