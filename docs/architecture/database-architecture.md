# Database Architecture

## Status

Planned — schema designed, migrations not created.

## Database

**PostgreSQL 14+**

## ORM

TypeORM or Prisma — see [../decisions/ADR-001-tech-stack.md](../decisions/ADR-001-tech-stack.md).

## Entity Relationship Diagram

```mermaid
erDiagram
    User ||--o{ BlogPost : authors
    User ||--o{ MediaAsset : uploads
    User ||--o{ AuditLog : performs
    User ||--o{ BackupLog : triggers
    User }|--|| Role : has

    BlogPost }|--|{ Category : "belongs to"
    BlogPost |o--o| MediaAsset : "featured image"

    Advertisement }|--|| AdSlot : "assigned to"

    User {
        uuid id PK
        string email UK
        string passwordHash
        string name
        enum role
        enum status
        timestamp createdAt
        timestamp updatedAt
    }

    BlogPost {
        uuid id PK
        string title
        string slug UK
        text excerpt
        text content
        enum status
        uuid authorId FK
        uuid featuredImageId FK
        timestamp publishedAt
        string metaTitle
        string metaDescription
        timestamp createdAt
        timestamp updatedAt
    }

    Category {
        uuid id PK
        string name
        string slug UK
        text description
        timestamp createdAt
        timestamp updatedAt
    }

    MediaAsset {
        uuid id PK
        string originalFilename
        string storageKey
        string mimeType
        int sizeBytes
        string url
        uuid uploadedById FK
        timestamp createdAt
    }

    Advertisement {
        uuid id PK
        string name
        enum slot
        text content
        string imageUrl
        boolean isActive
        timestamp startDate
        timestamp endDate
        timestamp createdAt
        timestamp updatedAt
    }
```

## Design Principles

- UUID primary keys (recommended) or serial integers
- Soft delete **not** used in Phase 1 — hard delete with confirmation
- Timestamps (`createdAt`, `updatedAt`) on all main entities
- Slugs indexed and unique on posts and categories
- Status enums enforced at DB and application level

## Connection

- Connection string via `DATABASE_URL` environment variable
- Connection pooling in production (PgBouncer or ORM pool)
- Migrations version-controlled in `apps/api`

## Search Strategy (Phase 1)

Simple approach: PostgreSQL `ILIKE` on title, excerpt, content with indexes.

Future: PostgreSQL full-text search (`tsvector`) or Elasticsearch.

## Related Documents

- [../database/tables.md](../database/tables.md)
- [../database/relationships.md](../database/relationships.md)
- [../database/indexes.md](../database/indexes.md)
- [../database/migrations.md](../database/migrations.md)
