# Workflow: Public Reading

## Status

Implemented, apart from the search entry point.

## Actors

Public Reader

## Steps

```mermaid
sequenceDiagram
    participant R as Reader
    participant W as Next.js
    participant A as NestJS API
    participant DB as PostgreSQL

    R->>W: Open homepage
    W->>A: GET /api/v1/posts
    A->>DB: Query published posts
    DB-->>A: Post list
    A-->>W: JSON response
    W-->>R: Render homepage

    R->>W: Click article
    W->>A: GET /api/v1/posts/:slug
    A->>DB: Query by slug + status=PUBLISHED
    DB-->>A: Post data
    A-->>W: Full post
    W-->>R: Render article with SEO meta + ads
```

## Alternative Flows

### Category Browse

1. Reader clicks category in navigation
2. Next.js loads `/category/[slug]`
3. API: `GET /api/v1/categories/:slug/posts`
4. Render filtered listing

### Search

1. Reader types in search bar
2. Navigate to `/search?q=query` or debounced inline results
3. API: `GET /api/v1/search?q=query`
4. Render search results

## Business Rules Applied

- BR-001: Only published posts returned
- BR-008: Search scoped to published posts

## Related Modules

- [../modules/public-website.md](../modules/public-website.md)
- [../modules/blog-posts.md](../modules/blog-posts.md)
- [../modules/search.md](../modules/search.md)
