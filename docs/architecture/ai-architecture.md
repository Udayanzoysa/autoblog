# AI Architecture (Phase 2)

## Status

**Phase 2** — specified, not implemented.

## Purpose

Automated tech article generation and publishing as **System 2** of the Dual System Architecture. Works alongside Manual Blog Management (System 1).

## Dual System Diagram

```mermaid
flowchart TB
    subgraph Manual["System 1 — Manual Blog (Phase 1)"]
        Editor[Rich Text Editor] --> BPM[BlogPostsModule]
        BPM --> DB[(blog_posts)]
    end

    subgraph AI["System 2 — AI Agent (Phase 2)"]
        Topics[Topic Config] --> Scheduler[NestJS Cron + Jitter]
        Scheduler --> Queue[BullMQ Queue]
        Queue --> Worker[Pass 1: Draft Generation]
        Worker --> LLM[OpenAI / Gemini]
        LLM --> Humanize[Pass 2: Humanization]
        Humanize --> Gate[Pass 3: Quality Gate ≥95%]
        Gate --> SEO[Pass 4: SEO + Author Persona]
        SEO --> Review{Review Queue?}
        Review -->|Yes| Draft[DRAFT]
        Review -->|No| Publish[PUBLISHED]
        Draft --> DB
        Publish --> DB
    end

    DB --> Web[Next.js Public Site — identical rendering]
```

> Public site never exposes `source` or AI metadata. Crawlers see identical HTML/schema for manual and AI posts.

## Components

| Component | Technology | Responsibility |
|---|---|---|
| Topic Config Service | NestJS | Store seed topics + generation parameters |
| Prompt Template Service | NestJS + PostgreSQL | Versioned LLM prompts |
| Humanization Worker | NestJS + BullMQ | Pass 2 rewrite for natural human voice |
| Quality Gate Service | NestJS | Banned phrases, uniqueness, human-likeness score |
| SEO Enrichment Service | NestJS | Meta tags, internal links, author persona |
| Author Persona Service | NestJS + PostgreSQL | Blogger identities for public bylines |
| Cron Scheduler | @nestjs/schedule | Trigger jobs with publish jitter |
| Job Queue | BullMQ + Redis | Async generation job processing |
| AI Provider Layer | OpenAI / Gemini adapters | Swappable LLM backend |
| Review Queue | Admin UI + API | Optional approval before publish |
| Generation Logs | PostgreSQL | Token usage, model, status audit (admin-only) |

## Design Rules

- **Never** call LLM inside HTTP request handlers
- All AI generation in BullMQ workers
- Cluster mode: minimum 5 posts per seed topic
- Store prompt version + model with every generated post
- Auto-publish configurable (review queue optional)
- Generated posts use `source = AI_GENERATED` **internally only — never public**
- Four-pass pipeline mandatory before publish
- Human-likeness score ≥ 95% default threshold
- Author persona required on all AI posts
- Publish jitter on all scheduled posts

## Related Documents

- [../modules/content-quality.md](../modules/content-quality.md)
- [../modules/ai-agent.md](../modules/ai-agent.md)
- [../workflows/ai-auto-posting.md](../workflows/ai-auto-posting.md)
- [queue-and-workers.md](./queue-and-workers.md)

## Scheduler Pattern

Example: **3 posts/day, inverted 3-day cycle** (with publish jitter)

```text
Day 1: Publish posts 1, 2, 3
Day 2-3: Rest interval
Day 4: Publish posts 4, 5, 6
Day 5-6: Rest interval
...
```

## External Dependencies

| Service | Purpose |
|---|---|
| Redis | BullMQ job broker |
| OpenAI API or Google Gemini | Article generation |
| RSS feeds (optional) | Topic inspiration |

---
