# Business Rules

> Extracted from [SRS.md](../SRS.md) Sections 5 and 6.15.

## Content & Publishing Rules

| ID | Rule | Module Impact |
|---|---|---|
| BR-001 | Only **Published** posts visible to public | Blog Posts, Search, Public Website |
| BR-002 | Published posts must have ≥ 1 category | Blog Posts, Categories |
| BR-003 | Post and category slugs must be unique | Blog Posts, Categories |
| BR-004 | Super Admin has unrestricted admin access | Users, Admin |
| BR-005 | Media stored with DB metadata record | Media |
| BR-006 | Ads assigned to sidebar/banner slots; inactive ads hidden | Advertisements |
| BR-007 | Only Super Admin can trigger/download backups | Backup |
| BR-008 | Search queries published posts only | Search |
| BR-009 | Rate limiting on auth and backup endpoints | Authentication, Backup |
| BR-010 | Critical admin actions logged | Audit Logs |

## AI Agent Rules (Phase 2)

| ID | Rule | Module Impact |
|---|---|---|
| BR-AI-001 | LLM calls only in BullMQ workers | AI Agent |
| BR-AI-002 | Prompt version + model stored internally (admin-only) | AI Agent |
| BR-AI-003 | Cluster mode minimum 5 posts per seed | AI Agent |
| BR-AI-004 | Failed jobs retry max 3 times with backoff | AI Agent |
| BR-AI-005 | Paused schedules do not queue jobs | AI Agent |
| BR-AI-006 | Auto-publish requires category + unique slug | AI Agent, Blog Posts |
| BR-AI-007 | **`source` and AI metadata never in public HTML/API/RSS/sitemap** | AI Agent, SEO, Public API |
| BR-AI-008 | Content must pass quality gate before auto-publish | Content Quality |
| BR-AI-009 | Banned AI cliché phrases blocked or rewritten | Content Quality |
| BR-AI-010 | Publish times include random jitter (± 15–45 min) | AI Agent Scheduler |
| BR-AI-011 | Every public AI post uses configured author persona | Content Quality, SEO |
| BR-AI-012 | Cluster siblings < 20% n-gram similarity | Content Quality |
| BR-AI-013 | Public JSON-LD schema identical for manual and AI posts | SEO |

## Enforcement Points

| Rule | Enforced In |
|---|---|
| BR-001 | BlogPostsService (public queries filter status=PUBLISHED) |
| BR-002 | BlogPostsService.publish() validation |
| BR-003 | Unique DB constraint + service validation |
| BR-AI-007 | Public API DTOs strip `source`; Next.js templates have no AI markers |
| BR-AI-008 | QualityGateService before BlogPostsService.create(published) |
| BR-AI-009 | BannedPhraseScanner in humanization pipeline |
| BR-AI-010 | AiSchedulerService.applyJitter() |
| BR-AI-011 | AuthorPersonaService.assignToPost() |
| BR-AI-012 | SimilarityCheckerService.compareCluster() |
