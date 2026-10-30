# Database Tables

## Status

Designed — not migrated.

## users

| Column | Type | Constraints |
|---|---|---|
| id | UUID | PK, default gen_random_uuid() |
| email | VARCHAR(255) | UNIQUE, NOT NULL |
| password_hash | VARCHAR(255) | NOT NULL |
| name | VARCHAR(255) | NOT NULL |
| role | user_role | NOT NULL, default 'BLOGGER' |
| status | user_status | NOT NULL, default 'ACTIVE' |
| created_at | TIMESTAMPTZ | NOT NULL, default now() |
| updated_at | TIMESTAMPTZ | NOT NULL, default now() |

## blog_posts

| Column | Type | Constraints |
|---|---|---|
| id | UUID | PK |
| title | VARCHAR(500) | NOT NULL |
| slug | VARCHAR(500) | UNIQUE, NOT NULL |
| excerpt | TEXT | NOT NULL |
| content | TEXT | NOT NULL |
| status | post_status | NOT NULL, default 'DRAFT' |
| author_id | UUID | FK → users.id, NOT NULL |
| featured_image_id | UUID | FK → media_assets.id, NULL |
| published_at | TIMESTAMPTZ | NULL |
| meta_title | VARCHAR(255) | NULL |
| meta_description | VARCHAR(500) | NULL |
| created_at | TIMESTAMPTZ | NOT NULL |
| updated_at | TIMESTAMPTZ | NOT NULL |

## categories

| Column | Type | Constraints |
|---|---|---|
| id | UUID | PK |
| name | VARCHAR(255) | NOT NULL |
| slug | VARCHAR(255) | UNIQUE, NOT NULL |
| description | TEXT | NULL |
| created_at | TIMESTAMPTZ | NOT NULL |
| updated_at | TIMESTAMPTZ | NOT NULL |

## post_categories

| Column | Type | Constraints |
|---|---|---|
| post_id | UUID | FK → blog_posts.id, PK |
| category_id | UUID | FK → categories.id, PK |

## media_assets

| Column | Type | Constraints |
|---|---|---|
| id | UUID | PK |
| original_filename | VARCHAR(500) | NOT NULL |
| storage_key | VARCHAR(500) | NOT NULL |
| mime_type | VARCHAR(100) | NOT NULL |
| size_bytes | INTEGER | NOT NULL |
| url | VARCHAR(1000) | NOT NULL |
| uploaded_by_id | UUID | FK → users.id, NOT NULL |
| created_at | TIMESTAMPTZ | NOT NULL |

## advertisements

| Column | Type | Constraints |
|---|---|---|
| id | UUID | PK |
| name | VARCHAR(255) | NOT NULL |
| slot | ad_slot | NOT NULL |
| content | TEXT | NULL |
| image_url | VARCHAR(1000) | NULL |
| link_url | VARCHAR(1000) | NULL |
| is_active | BOOLEAN | NOT NULL, default false |
| start_date | TIMESTAMPTZ | NULL |
| end_date | TIMESTAMPTZ | NULL |
| created_at | TIMESTAMPTZ | NOT NULL |
| updated_at | TIMESTAMPTZ | NOT NULL |

## backup_logs

| Column | Type | Constraints |
|---|---|---|
| id | UUID | PK |
| filename | VARCHAR(500) | NOT NULL |
| size_bytes | INTEGER | NULL |
| status | backup_status | NOT NULL |
| triggered_by_id | UUID | FK → users.id, NOT NULL |
| error_message | TEXT | NULL |
| expires_at | TIMESTAMPTZ | NULL |
| created_at | TIMESTAMPTZ | NOT NULL |

## audit_logs

| Column | Type | Constraints |
|---|---|---|
| id | UUID | PK |
| user_id | UUID | FK → users.id, NULL |
| action | VARCHAR(100) | NOT NULL |
| entity | VARCHAR(100) | NULL |
| entity_id | UUID | NULL |
| metadata | JSONB | NULL |
| ip_address | VARCHAR(45) | NULL |
| created_at | TIMESTAMPTZ | NOT NULL |
