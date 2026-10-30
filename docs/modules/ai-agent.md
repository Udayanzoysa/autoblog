# Module: AI Agent & Automated Auto-Posting

## Status

**Phase 2** — specified, not implemented. Do not build during Phase 1 scaffolding.

## Purpose

Automated content pipeline allowing Super Admin to configure seed topics, generation parameters, batch cluster posts, and cron-based publishing schedules. Background workers (BullMQ + NestJS) call LLM APIs, validate output, and auto-publish SEO-optimized articles to PostgreSQL.

## Dual System Context

| System | Phase | Content Source |
|---|---|---|
| Manual Blog Management | Phase 1 | Human via rich text editor |
| **AI Agent (this module)** | Phase 2 | LLM-generated via scheduled workers |

Both write to `blog_posts` with `source = AI_GENERATED`.

## Scope

| In Scope (Phase 2) | Out of Scope |
|---|---|
| Topic & prompt ingestion UI | Real-time LLM in HTTP handlers |
| Generation parameter config | Public reader AI chat |
| Batch cluster generation (5+ posts) | Image generation (text only Phase 2) |
| Prompt template versioning | |
| BullMQ job queue + workers | |
| Cron publishing scheduler | |
| Admin review queue (optional) | |
| Auto-publish to blog_posts | |
| Generation job monitoring | |
| **Human-like content pipeline** | Multi-pass humanization + quality gate |
| **Author persona system** | Public byline identical to human blogger |
| OpenAI / Gemini abstraction | |

## Backend Files (Planned)

```text
apps/api/src/ai-agent/
├── ai-agent.module.ts
├── ai-agent.controller.ts          # Admin config endpoints
├── ai-agent.service.ts
├── ai-generation.worker.ts           # BullMQ processor
├── ai-scheduler.service.ts           # NestJS cron
├── entities/
│   ├── ai-prompt-template.entity.ts
│   ├── ai-generation-job.entity.ts
│   ├── ai-schedule.entity.ts
│   └── ai-generation-log.entity.ts
├── dto/
│   ├── create-topic-config.dto.ts
│   ├── create-schedule.dto.ts
│   └── cluster-generation.dto.ts
└── providers/
    ├── ai-provider.interface.ts
    ├── openai.provider.ts
    └── gemini.provider.ts
```

## Admin Pages

| Page | Path | Purpose |
|---|---|---|
| AI Dashboard | `/admin/ai` | Job status overview |
| Topic Config | `/admin/ai/topics` | Seed topics + parameters |
| Prompt Templates | `/admin/ai/prompts` | Versioned prompt management |
| Schedules | `/admin/ai/schedules` | Cron publishing config |
| Review Queue | `/admin/ai/review` | Approve generated drafts |
| Generation Logs | `/admin/ai/logs` | Token usage, status history |

## Generation Parameters

Admin configures per topic or template:

| Parameter | Description | Example |
|---|---|---|
| Seed Topic | Core subject | "Best VPN services 2026" |
| Target Audience | Reader persona | "Privacy-conscious home users" |
| Micro-Niche Angles | Sub-topic variations | "Mobile VPN", "Router VPN", "Streaming VPN" |
| Monetization Hooks | Affiliate/CTA placement rules | "Include comparison table + affiliate disclaimer" |
| Structure Blueprint | Section outline | Intro → H2 comparison → H2 setup steps → Conclusion |
| Tone | Writing style | Informative, conversational |
| Cluster Size | Posts per seed | 5 (minimum for cluster mode) |
| Category | Target category slug | software |

## Batch Cluster Generation

From one seed topic, the AI Agent spawns a **cluster** of 5+ related posts:

```text
Seed: "Home lab setup guide"
  ├── Cluster Post 1: "Essential hardware for a home lab"
  ├── Cluster Post 2: "Proxmox vs ESXi for beginners"
  ├── Cluster Post 3: "Network segmentation best practices"
  ├── Cluster Post 4: "Storage options: NAS vs local SSD"
  └── Cluster Post 5: "Monitoring your home lab with Grafana"
```

Each cluster post gets unique slug, meta description, and scheduled publish slot.

## Cron Publishing Scheduler

Configurable via `/admin/ai/schedules`:

| Setting | Type | Example |
|---|---|---|
| `postsPerDay` | integer | 3 |
| `intervalCycleDays` | integer | 3 (inverted 3-day cycle) |
| `activeHoursStart` | time | 08:00 |
| `activeHoursEnd` | time | 20:00 |
| `timezone` | string | Asia/Colombo |
| `autoPublish` | boolean | true (skip review queue) |
| `isActive` | boolean | true |

**Example behaviour:** 3 posts published daily across an inverted 3-day interval cycle — day 1 publishes cluster posts 1–3, day 4 publishes posts 4–6, maintaining consistent output without over-publishing.

## API Endpoints (Planned)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/admin/ai/topics` | List topic configs |
| POST | `/api/v1/admin/ai/topics` | Create topic config |
| POST | `/api/v1/admin/ai/generate` | Trigger manual generation job |
| POST | `/api/v1/admin/ai/generate-cluster` | Trigger cluster batch (5+ posts) |
| GET | `/api/v1/admin/ai/jobs` | List generation jobs |
| GET | `/api/v1/admin/ai/jobs/:id` | Job detail + status |
| GET | `/api/v1/admin/ai/schedules` | List schedules |
| POST | `/api/v1/admin/ai/schedules` | Create schedule |
| PATCH | `/api/v1/admin/ai/schedules/:id/pause` | Pause schedule |
| PATCH | `/api/v1/admin/ai/schedules/:id/resume` | Resume schedule |
| DELETE | `/api/v1/admin/ai/schedules/:id` | Delete schedule |
| GET | `/api/v1/admin/ai/review-queue` | Pending approval posts |
| PATCH | `/api/v1/admin/ai/review-queue/:id/approve` | Approve and publish |
| GET | `/api/v1/admin/ai/logs` | Generation logs |

## Job Lifecycle

```text
PENDING → PROCESSING → COMPLETED → PUBLISHED
                    ↘ FAILED (retryable)
```

## Auto-Publishing Flow

1. Cron scheduler triggers generation job at configured time (+ publish jitter)
2. Worker loads prompt template + topic parameters
3. **Pass 1:** Worker calls LLM — draft generation
4. **Pass 2:** Humanization worker rewrites for natural human expert voice
5. **Pass 3:** Quality gate — banned phrases, uniqueness, human-likeness score
6. **Pass 4:** SEO enrichment — meta tags, internal links, author persona, JSON-LD
7. If review queue enabled → save as DRAFT, notify admin
8. If auto-publish enabled → insert into `blog_posts` with status PUBLISHED
9. Log generation metadata internally (never exposed publicly)
10. Post appears on public site **identically to manual posts**

See [content-quality.md](./content-quality.md) for full human-like generation specification.

## Business Rules

- BR-AI-001: LLM calls only in BullMQ workers
- BR-AI-002: Every generated post stores prompt version and model used (admin-only)
- BR-AI-003: Cluster generation minimum 5 posts when cluster mode enabled
- BR-AI-004: Failed jobs retry up to 3 times with exponential backoff
- BR-AI-005: Paused schedules do not queue new jobs
- BR-AI-006: Auto-published posts must pass same validation as manual publish (category required, unique slug)
- BR-AI-007: `source` and AI metadata **never** exposed in public HTML/API/RSS/sitemap
- BR-AI-008: Content must pass quality gate before auto-publish
- BR-AI-009: Banned cliché phrases blocked or rewritten
- BR-AI-010: Publish times include random jitter (± 15–45 min)
- BR-AI-011: Every public AI post uses configured author persona byline
- BR-AI-012: Cluster sibling posts < 20% n-gram similarity
- BR-AI-013: Public JSON-LD identical for manual and AI posts

## Dependencies

- Redis + BullMQ (queue infrastructure)
- BlogPostsModule (publish target)
- CategoriesModule (category assignment)
- OpenAI API or Google Gemini API

## Environment Variables

| Variable | Description |
|---|---|
| `REDIS_URL` | Redis connection for BullMQ |
| `OPENAI_API_KEY` | OpenAI credentials |
| `GEMINI_API_KEY` | Gemini credentials (alternative) |
| `AI_DEFAULT_PROVIDER` | `openai` or `gemini` |
| `AI_DEFAULT_MODEL` | e.g., `gpt-4o`, `gemini-1.5-pro` |
| `AI_MAX_RETRIES` | Default: 3 |
| `AI_REVIEW_REQUIRED` | `true` to enable review queue |
| `AI_HUMAN_LIKENESS_THRESHOLD` | Min quality score to auto-publish (default: 95) |
| `AI_PUBLISH_JITTER_MINUTES` | Random publish offset (default: 30) |
| `AI_DETECTION_ENABLED` | Optional external AI detection API |
| `AI_DETECTION_THRESHOLD` | Max AI probability before reject (default: 30) |

## Related Documents

- [content-quality.md](./content-quality.md) — **Human-like generation & crawler parity**

- [ai-auto-posting.md](./ai-auto-posting.md) — legacy alias, see this file
- [rss-ingestion.md](./rss-ingestion.md)
- [blog-posts.md](./blog-posts.md)
- [../architecture/ai-architecture.md](../architecture/ai-architecture.md)
- [../architecture/queue-and-workers.md](../architecture/queue-and-workers.md)
- [../workflows/ai-auto-posting.md](../workflows/ai-auto-posting.md)

## Acceptance Criteria (Phase 2)

- [ ] Admin can configure seed topic and generation parameters
- [ ] Cluster mode generates 5+ related posts from one seed
- [ ] Cron scheduler publishes configured posts/day on interval cycle
- [ ] Generated posts appear on public site with correct SEO
- [ ] Review queue allows approve/reject before publish
- [ ] Failed jobs retry and log errors
- [ ] No LLM calls in HTTP request handlers
- [ ] Generation logs record model, tokens, prompt version
- [ ] **Human-likeness quality gate passes before auto-publish**
- [ ] **No AI markers in public HTML, meta, JSON-LD, or API**
- [ ] **Author persona byline on all AI posts**
- [ ] **AI posts visually identical to manual posts on public site**
