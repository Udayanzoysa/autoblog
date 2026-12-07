# WalletBriefly editorial workflow

## Status

**Production schedules and publisher active.** OpenAI research, both Gmail deliveries, and a reviewer image reply passed live manual tests. The review email and image reply workflows have each completed a scheduled run. The first draft is approved for 08:00 on 2026-12-08 (Asia/Colombo). See [editorial automation setup and verification](../operations/editorial-automation.md) and [current project status](../changelog/current-status.md).

| Step | Behavior |
| --- | --- |
| Research | At 05:00 and 17:00 Asia/Colombo, n8n checks existing topics, optionally reads Google Search Console queries, and uses current web research to draft a U.S. personal finance article with sources and SEO fields. |
| Deliver | n8n sends the current draft to each configured reviewer in a separate Gmail thread with a private review link. |
| Revise | A supported attachment to the latest review email sets the featured image. Image replies and staff edits both invalidate previous approvals and trigger a fresh delivery to both reviewers. |
| Approve | An authorized reviewer checks the latest draft in Editorial Queue and reserves an available 08:00 or 20:00 Asia/Colombo slot after both sends are recorded. |
| Publish | The API publishes at most one approved article per slot. It creates the public article with its cover image, categories, SEO metadata, and sources. Website feeds and the sitemap use the normal public data path. |

Scheduled editorial posts and articles with a generic admin byline are publicly credited to Nadeesh De Zoysa, Senior Account at Techwing Cloud. The approving reviewer's account is recorded internally on scheduled posts.

### Historical Phase 2 design

The following proposal documents the earlier BullMQ design. Use the steps above and the deployment runbook for the current implementation.

## Actors

Super Admin (configuration), System (BullMQ workers + NestJS cron)

## Overview

End-to-end pipeline: admin configures topics and schedules → cron triggers jobs → workers call LLM → content validated → auto-published to PostgreSQL → live on public site.

---

## Flow 1: Topic Configuration & Manual Trigger

```mermaid
sequenceDiagram
    participant A as Super Admin
    participant UI as Admin Portal
    participant API as AiAgentModule
    participant Q as BullMQ Queue
    participant W as Generation Worker
    participant LLM as OpenAI/Gemini
    participant DB as PostgreSQL

    A->>UI: Configure seed topic + parameters
    UI->>API: POST /admin/ai/topics
    API->>DB: Save topic config + prompt template

    A->>UI: Click "Generate Now" or "Generate Cluster"
    UI->>API: POST /admin/ai/generate-cluster
    API->>Q: Enqueue N jobs (N=cluster size, min 5)
    Q->>W: Process job
    W->>W: Load prompt template + parameters
    W->>LLM: Structured prompt submission
    LLM-->>W: Generated HTML/Markdown
    W->>W: Pass 2 — Humanization rewrite
    W->>W: Pass 3 — Quality gate (banned phrases, uniqueness, score ≥ 95%)
    W->>W: Pass 4 — SEO enrichment (meta, internal links, author persona)
    alt Review queue enabled
        W->>DB: Insert blog_post status=DRAFT, source=AI_GENERATED
        W->>DB: Update job status=COMPLETED
    else Auto-publish enabled
        W->>DB: Insert blog_post status=PUBLISHED, source=AI_GENERATED
        W->>DB: Update job status=PUBLISHED
    end
```

---

## Flow 2: Cron-Based Scheduled Publishing

```mermaid
flowchart TD
    A[NestJS Cron Scheduler] --> B{Schedule active?}
    B -->|No| Z[Skip]
    B -->|Yes| C{Within active hours?}
    C -->|No| Z
    C -->|Yes| D{Posts remaining today?}
    D -->|No| Z
    D -->|Yes| E[Select next topic/cluster from queue]
    E --> F[Enqueue BullMQ generation job]
    F --> G[Worker: LLM generation]
    G --> H{Valid output?}
    H -->|No| I[Retry or mark FAILED]
    H -->|Yes| J{Auto-publish?}
    J -->|No| K[Save DRAFT → Review Queue]
    J -->|Yes| L[Insert PUBLISHED blog_post]
    L --> M[Update interval cycle counter]
    M --> N[Post live on public site]
```

### Scheduler Example: 3 Posts/Day, Inverted 3-Day Cycle

| Day | Action |
|---|---|
| Day 1 | Publish cluster posts 1, 2, 3 |
| Day 2 | Rest (inverted interval) |
| Day 3 | Rest (inverted interval) |
| Day 4 | Publish cluster posts 4, 5, 6 |
| Day 5–6 | Rest |
| Day 7 | Publish next cluster batch |

---

## Flow 3: Review Queue Approval

```mermaid
sequenceDiagram
    participant A as Super Admin
    participant UI as Review Queue
    participant API as AiAgentModule
    participant DB as PostgreSQL

    A->>UI: Open /admin/ai/review
    UI->>API: GET /admin/ai/review-queue
    API-->>UI: List DRAFT AI-generated posts
    A->>UI: Preview post content
    A->>UI: Click Approve
    UI->>API: PATCH /admin/ai/review-queue/:id/approve
    API->>DB: Update status=PUBLISHED, set publishedAt
    API-->>UI: Success — post now live
```

---

## Prompt Structure (Sent to LLM)

```text
SYSTEM: You are an SEO tech blog writer...

TOPIC: {seedTopic}
AUDIENCE: {targetAudience}
NICHE ANGLE: {microNicheAngle}
STRUCTURE:
  - Introduction (hook + overview)
  - H2: {section1}
  - H2: {section2}
  - H2: {section3}
  - Monetization hook: {monetizationHook}
  - Conclusion with CTA
TONE: {tone}
OUTPUT: HTML with H1/H2/H3, no markdown fences
SEO: Include meta title and meta description
MIN WORDS: 800
```

---

## Design Rules

- **Never** call LLM inside HTTP request handlers
- All generation via BullMQ workers
- **Four-pass pipeline:** draft → humanize → quality gate → SEO enrich
- **`source` field never exposed publicly** — internal admin metadata only
- Store prompt version + model with every generated post (admin-only)
- Validate output before any DB write
- Idempotent job processing (safe to retry)
- Failed jobs: 3 retries with exponential backoff
- Publish with time jitter to avoid robotic crawl patterns

## Related Documents

- [../modules/content-quality.md](../modules/content-quality.md) — Human-like generation spec

- [../modules/ai-agent.md](../modules/ai-agent.md)
- [../modules/rss-ingestion.md](../modules/rss-ingestion.md)
- [../architecture/ai-architecture.md](../architecture/ai-architecture.md)
- [../architecture/queue-and-workers.md](../architecture/queue-and-workers.md)
