# Workflow: Post Creation and Publishing

## Status

Planned.

## Actors

Super Admin / Blogger

## Steps

```mermaid
flowchart TD
    A[Open Post Editor] --> B[Enter title, content, category]
    B --> C{Save or Publish?}
    C -->|Save Draft| D[POST /admin/posts status=DRAFT]
    C -->|Publish| E[Validate required fields]
    E --> F{Valid?}
    F -->|No| G[Show validation errors]
    F -->|Yes| H[POST/PUT status=PUBLISHED]
    D --> I[Post saved — not public]
    H --> J[Set publishedAt timestamp]
    J --> K[Post visible on public site]
    K --> L[Appears in search and sitemap]
```

## Validation on Publish

- Title required
- Excerpt required
- Content required
- At least one category (BR-002)
- Unique slug (BR-003)

## Related Modules

- [../modules/blog-posts.md](../modules/blog-posts.md)
- [../modules/categories.md](../modules/categories.md)
- [../modules/seo.md](../modules/seo.md)
