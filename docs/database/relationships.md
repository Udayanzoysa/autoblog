# Database Relationships

## Status

Designed — not migrated.

## Relationship Map

```text
users (1) ──< (N) blog_posts         [author_id]
users (1) ──< (N) media_assets       [uploaded_by_id]
users (1) ──< (N) backup_logs        [triggered_by_id]
users (1) ──< (N) audit_logs         [user_id]

blog_posts (N) >──< (N) categories   [post_categories join table]
blog_posts (N) ──> (0..1) media_assets [featured_image_id]

advertisements — standalone (no FK)
backup_logs — standalone audit
audit_logs — standalone audit
```

## Cascade Rules

| Relationship | On Delete |
|---|---|
| user → blog_posts | RESTRICT (cannot delete user with posts) |
| user → media_assets | SET NULL or RESTRICT |
| category → post_categories | CASCADE |
| post → post_categories | CASCADE |
| media → blog_posts.featured_image_id | SET NULL |

## Join Table: post_categories

Many-to-many between posts and categories.

Alternative Phase 1 simplification: single `category_id` FK on `blog_posts` (many-to-one). Document decision when implementing.

## Related Documents

- [tables.md](./tables.md)
- [schema-overview.md](./schema-overview.md)
