# Acceptance Criteria — Phase 1

> From [SRS.md Section 16](../SRS.md).

Phase 1 is complete when all items below pass verification:

## Public Reader Experience

- [ ] Browse and read published articles without registration
- [ ] Filter articles by category
- [ ] Search articles in real time
- [ ] Article pages have correct SEO meta tags and OG tags
- [ ] Sidebar and banner ad slots display active ads
- [ ] Responsive on mobile, tablet, and desktop

## Admin Portal

- [ ] Super Admin can log in via secure portal
- [ ] Full CRUD on blog posts, categories, and media
- [ ] Publish and unpublish posts
- [ ] Create and manage internal users/bloggers
- [ ] Trigger and download PostgreSQL backup
- [ ] Admin endpoints reject unauthenticated requests

## Security

- [ ] Passwords stored hashed (bcrypt)
- [ ] JWT authentication works correctly
- [ ] Protection against XSS, SQL injection, unauthorized access verified

## Infrastructure

- [ ] Media uploads stored locally and served in articles
- [ ] Storage layer abstracted for future S3 migration
- [ ] `docs/` folder contains setup, API, architecture, environment docs

## Manual Blog Management

- [ ] Rich text editor supports H1/H2/H3, images, links, highlights, attachments
- [ ] Custom URL slugs with uniqueness validation
- [ ] Draft/Published status toggle in post editor
- [ ] Manual posts marked with `source = MANUAL`

## Testing

- [ ] Core workflows pass functional testing
- [ ] Auth, post CRUD, and publish flow have automated tests

---

## Phase 2 Acceptance Criteria — AI Agent

> From [SRS.md Section 17](../SRS.md) and [ai-agent.md](../modules/ai-agent.md).

- [ ] Super Admin can configure seed topics and generation parameters
- [ ] Cluster mode generates 5+ related posts from one seed topic
- [ ] Cron scheduler publishes configured posts/day on interval cycle (e.g., 3/day, inverted 3-day)
- [ ] Generated posts auto-publish to public site with correct SEO meta tags
- [ ] Review queue allows approve/reject before publish (when enabled)
- [ ] No LLM calls inside HTTP request handlers (BullMQ workers only)
- [ ] Generation logs record model, tokens, and prompt version
- [ ] **Human-likeness quality gate (≥95%) passes before auto-publish**
- [ ] **No AI origin markers in public HTML, meta tags, JSON-LD, RSS, or API**
- [ ] **Author persona byline on all AI posts — identical rendering to manual posts**
- [ ] **Publish jitter applied; cluster posts pass uniqueness checks**
