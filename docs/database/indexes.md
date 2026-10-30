# Database Indexes

## Status

Designed — not created.

## Required Indexes

| Table | Index | Columns | Purpose |
|---|---|---|---|
| blog_posts | idx_posts_slug | slug | Unique lookup by slug |
| blog_posts | idx_posts_status_published | status, published_at DESC | Public listings |
| blog_posts | idx_posts_author | author_id | Admin filtering |
| categories | idx_categories_slug | slug | Category lookup |
| post_categories | idx_post_categories_category | category_id | Category post listings |
| users | idx_users_email | email | Login lookup |
| media_assets | idx_media_uploaded_by | uploaded_by_id | Media library |
| advertisements | idx_ads_slot_active | slot, is_active | Active ad lookup |
| audit_logs | idx_audit_created | created_at DESC | Log queries |
| backup_logs | idx_backup_created | created_at DESC | Backup history |

## Search Index (Phase 1)

Simple ILIKE — no special index required initially.

## Future: Full-Text Search

```sql
ALTER TABLE blog_posts ADD COLUMN search_vector tsvector;
CREATE INDEX idx_posts_fts ON blog_posts USING GIN(search_vector);
```

## Related Documents

- [../modules/search.md](../modules/search.md)
- [migrations.md](./migrations.md)
