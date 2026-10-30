# Module: Search

## Status

Planned — not implemented.

## Purpose

Allow public readers to search published blog posts in real time.

## Scope

| In Scope (Phase 1) | Out of Scope |
|---|---|
| Search published posts only | Full-text search engine (Elasticsearch) |
| Match title, excerpt, body | Search analytics |
| Real-time/debounced UI search | Fuzzy matching |
| Paginated results | Search suggestions/autocomplete (optional) |

## Backend Files (Planned)

```text
apps/api/src/search/
├── search.module.ts
├── search.controller.ts
├── search.service.ts
└── dto/search-query.dto.ts
```

## API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/v1/search?q=&page=&limit=` | Public | Search published posts |

## Search Query Parameters

| Param | Type | Default | Description |
|---|---|---|---|
| q | string | required | Search query (min 2 chars) |
| page | integer | 1 | Page number |
| limit | integer | 10 | Results per page (max 50) |
| category | string | — | Optional category slug filter |

## Search Response

```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Article Title",
      "slug": "article-title",
      "excerpt": "Short summary...",
      "category": { "name": "AI", "slug": "ai" },
      "publishedAt": "2026-07-01T00:00:00Z",
      "featuredImageUrl": "https://..."
    }
  ],
  "meta": { "total": 42, "page": 1, "limit": 10 }
}
```

## Phase 1 Implementation

PostgreSQL `ILIKE` query:

```sql
SELECT * FROM blog_posts
WHERE status = 'PUBLISHED'
  AND (title ILIKE '%query%' OR excerpt ILIKE '%query%' OR content ILIKE '%query%')
ORDER BY published_at DESC
LIMIT 10 OFFSET 0;
```

## Future Enhancement

PostgreSQL full-text search (`tsvector` + GIN index) or Elasticsearch.

## Frontend Components

| Component | Location |
|---|---|
| SearchBar | Header (all public pages) |
| SearchResults | `/search?q=` page |

## Business Rules

- BR-008: Search only published posts
- Minimum query length: 2 characters
- Empty results show friendly empty state

## Related Documents

- [blog-posts.md](./blog-posts.md)
- [public-website.md](./public-website.md)

## Acceptance Criteria

- [ ] Search bar visible on all public pages
- [ ] Results update for valid queries
- [ ] Draft posts never appear in results
- [ ] Empty query returns validation error
- [ ] Response time under 1 second (NFR-PERF-002)
