# Current Project Status

## Last Updated

2026-08-10

## Current Phase

Phase 1 implementation — Milestones 0–6 complete

## Currently Working On

- Nothing in progress

## Completed Recently

- Google-friendly SEO: admin fields, slug 301s, metadata/JSON-LD, sitemap `lastModified`
- Public TechDiscourse redesign + Site Settings (admin + public API)
- Demo seed posts with featured images
- `MediaModule` + Users admin UI

## Verified Behaviour

| Check | Result |
|---|---|
| `GET /health` | `{"status":"ok","database":"connected"}` |
| Login with correct credentials | 200, JWT issued, role `SUPER_ADMIN` |
| Wrong password vs unknown email | Identical 401 `INVALID_CREDENTIALS` — no account enumeration |
| Draft fetched by public slug | 404 — indistinguishable from a missing post (BR-001) |
| Publish / unpublish | Homepage and article URL update immediately |
| `GET /settings` | Returns TechDiscourse defaults (or admin overrides) |
| `PUT /admin/settings` accent change | Reflected on public homepage CSS variables after refresh |
| Seeded demo posts | Homepage hero + cards with `/uploads` images |
| Article page | Hero, breadcrumbs, related list, sidebar widgets |
| `/admin/settings` | Super Admin only; brand/theme/buttons/sidebar/SEO form |
| Image upload + `GET /uploads/...` | 200 |
| Delete media featured on published post | `409 MEDIA_IN_USE` |
| Home/category/article SEO fields | Emitted in `<head>` + JSON-LD |
| Renamed post/category slug | Old URL 301s via `SlugRedirect` |

## Blocked

- Nothing

## Pending

### Phase 1 — Remaining
- [ ] Search module (header input is a stub → `/search`)
- [ ] Advertisements module and real ad slots
- [ ] Backup module and its admin page
- [ ] Tests
- [ ] Optional: TipTap PDF/attachment embeds

### Phase 2 — AI Agent (Specified, Not Started)
- [ ] Redis + BullMQ infrastructure
- [ ] AI Agent module (topic config, cluster generation)
- [ ] Content Quality module (humanization pipeline, quality gate)
- [ ] Author persona system
- [ ] Banned phrase blocklist + human-likeness scoring
- [ ] Cron publishing scheduler with publish jitter
- [ ] LLM provider abstraction (OpenAI/Gemini)
- [ ] Public API strips `source` field — no AI markers in HTML

## Known Issues

See [known-issues.md](./known-issues.md).
