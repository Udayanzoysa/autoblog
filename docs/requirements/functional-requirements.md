# Functional Requirements

> Extracted from [SRS.md](../SRS.md) v1.1. Full detail with requirement IDs in SRS Section 6.

## Status

Specified — not implemented.

---

## Dual System Architecture

| System | Phase | Module Doc |
|---|---|---|
| Manual Blog Management | Phase 1 | [blog-posts.md](../modules/blog-posts.md) |
| AI Agent & Auto-Posting | Phase 2 | [ai-agent.md](../modules/ai-agent.md) |

Both systems publish to the same `blog_posts` table and share public rendering, SEO, categories, and search.

---

## Public Website

| ID | Requirement |
|---|---|
| FR-PUB-001 | Homepage displays published articles |
| FR-PUB-002 | Article detail page with clean reading layout |
| FR-PUB-003 | Responsive mobile/tablet/desktop layouts |
| FR-PUB-004 | No registration required to read |
| FR-PUB-005 | Display title, date, category, author metadata |
| FR-PUB-006 | Support featured images |
| FR-PUB-007 | Paginated or lazy-loaded listings |

## SEO

| ID | Requirement |
|---|---|
| FR-SEO-001 | Dynamic page titles and meta descriptions |
| FR-SEO-002 | Open Graph tags on article pages |
| FR-SEO-003 | Clean URL structures (`/blog/{slug}`) |
| FR-SEO-004 | Next.js SSR/SSG for public pages |
| FR-SEO-005 | XML sitemap generation |
| FR-SEO-006 | Canonical URLs |
| FR-SEO-007 | Noindex on admin routes |

## Categories, Search, Advertisements, Authentication

See [SRS.md Section 6.3–6.6](../SRS.md) for FR-CAT, FR-SRH, FR-ADS, FR-AUTH requirements.

---

## Manual Blog Management Module (Phase 1)

> Human-authored content via admin rich text editor.

| ID | Requirement |
|---|---|
| FR-POST-001 | Create posts with title, slug, excerpt, body, featured image, category, author, status |
| FR-POST-002 | Edit existing blog posts |
| FR-POST-003 | Delete posts with confirmation |
| FR-POST-004 | Draft / Published / Archived statuses |
| FR-POST-005 | Publish and unpublish posts |
| FR-POST-006 | Auto-generate slug from title when not manually set |
| FR-POST-007 | Validate required fields before save/publish |
| FR-POST-008 | Record created and updated timestamps |
| FR-POST-009 | **Rich text editor (WYSIWYG):** H1/H2/H3 headings, embedded images, hyperlinks, text highlighting, attachment feeds |
| FR-POST-010 | Prevent duplicate slugs |
| FR-POST-011 | **Custom URL slugs** for SEO-optimized routing |
| FR-POST-012 | **Status toggle** between Draft and Published in editor |
| FR-POST-013 | Inline image insertion from media library |
| FR-POST-014 | Attachment embedding (PDF/document feeds from media library) |
| FR-POST-015 | `source` field distinguishes MANUAL vs AI_GENERATED posts |

### Rich Text Editor Capabilities

| Feature | Detail |
|---|---|
| Headings | H1, H2, H3 block formatting |
| Images | Inline embed from media library |
| Links | Hyperlink insertion with URL and anchor text |
| Highlighting | Text highlight/color formatting |
| Attachments | Embed downloadable attachment feeds |
| Categories | Assign one or more categories from editor |
| Slug | Manual override or auto-generated |
| Status | Draft ↔ Published toggle |

---

## AI Agent & Automated Auto-Posting Module (Phase 2)

> Automated topic-driven content generation and scheduled publishing.

| ID | Requirement |
|---|---|
| FR-AI-001 | Admin inputs core seed topics for generation |
| FR-AI-002 | Configure generation parameters: target audience, micro-niche angles, monetization hooks, structural blueprint (Intro, H2 steps, conclusion), tone |
| FR-AI-003 | **Batch cluster generation:** spawn 5+ semantically similar/sequential posts from one seed topic |
| FR-AI-004 | Prompt template management with versioning |
| FR-AI-005 | All LLM calls in BullMQ background workers — never in HTTP handlers |
| FR-AI-006 | OpenAI or Gemini integration via provider abstraction |
| FR-AI-007 | Validate AI output (non-empty, valid structure, minimum word count) |
| FR-AI-008 | Retry failed jobs with exponential backoff |
| FR-AI-009 | Record metadata: provider, model, prompt version, tokens, status, timestamp |
| FR-AI-010 | Optional admin review queue before publish |
| FR-AI-011 | **Cron publishing scheduler:** posts/day, interval cycle (e.g., 3/day inverted 3-day), time windows, timezone, target categories |
| FR-AI-012 | Scheduler queues jobs and auto-publishes to `blog_posts` at scheduled times |
| FR-AI-013 | Generated content stored as HTML/Markdown with SEO fields |
| FR-AI-014 | Auto-generate SEO slugs from AI titles |
| FR-AI-015 | Pause, resume, delete active schedules |
| FR-AI-016 | Admin portal shows job status: pending, processing, completed, failed, published |
| FR-AI-017 | Optional RSS feed ingestion for topic inspiration |
| FR-AI-018 | Auto-published posts appear identically to manual posts on public site |

### Human-Like Content & Crawler Parity

| ID | Requirement |
|---|---|
| FR-AI-019 | Multi-pass pipeline: draft → humanization → quality gate → SEO enrichment |
| FR-AI-020 | Humanization: natural voice, varied sentences, specific examples, no clichés |
| FR-AI-021 | Quality gate: banned phrases, uniqueness, readability, ≥95% human-likeness score |
| FR-AI-022 | `source=AI_GENERATED` never in public HTML, API, RSS, sitemap, JSON-LD |
| FR-AI-023 | Same template, URLs, OG, JSON-LD as manual — no AI meta/attributes |
| FR-AI-024 | Author persona byline (name, bio, avatar) on all AI posts |
| FR-AI-025 | Configurable banned AI cliché phrase blocklist |
| FR-AI-026 | Cluster uniqueness: distinct angles, < 20% sibling similarity |
| FR-AI-027 | Publish time jitter + minimum gap between posts |
| FR-AI-028 | E-E-A-T: author pages, expertise, internal links, factual specificity |
| FR-AI-029 | Optional AI-detection API; reject/re-humanize above threshold |

See [content-quality.md](../modules/content-quality.md).

### Scheduler Configuration Example

| Setting | Example Value |
|---|---|
| Posts per day | 3 |
| Interval cycle | Inverted 3-day frequency |
| Active hours | 08:00–20:00 |
| Timezone | Asia/Colombo |
| Auto-publish | Enabled (skip review queue) |
| Cluster size | 5 posts per seed topic |

---

## Media, Users, Backup, API, Documentation

See [SRS.md Section 6.9–6.14](../SRS.md) for FR-MED, FR-USER, FR-BKP, FR-API, FR-DOC requirements.

---

## Module Mapping

| Requirement Group | Module Doc |
|---|---|
| FR-PUB, FR-SEO | [public-website.md](../modules/public-website.md), [seo.md](../modules/seo.md) |
| FR-CAT | [categories.md](../modules/categories.md) |
| FR-SRH | [search.md](../modules/search.md) |
| FR-ADS | [advertisements.md](../modules/advertisements.md) |
| FR-AUTH | [authentication.md](../modules/authentication.md) |
| FR-POST (Manual) | [blog-posts.md](../modules/blog-posts.md) |
| FR-AI (AI Agent) | [ai-agent.md](../modules/ai-agent.md) |
| FR-AI-019–029 (Quality) | [content-quality.md](../modules/content-quality.md) |
| FR-MED | [media.md](../modules/media.md) |
| FR-USER | [users.md](../modules/users.md) |
| FR-BKP | [backup.md](../modules/backup.md) |
