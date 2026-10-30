# Module: RSS Ingestion (Phase 2)

## Status

**Deferred to Phase 2** — do not implement during Phase 1.

## Purpose

Fetch and parse tech news RSS feeds to provide source material for AI auto-posting.

## Planned Features

- Configure RSS feed URLs in admin portal
- Scheduled fetch via cron job (BullMQ)
- Parse feed items (title, link, summary, published date)
- Deduplicate already-processed items
- Pass new items to AI generation queue

## Planned Feed Sources (Examples)

- TechCrunch RSS
- Ars Technica RSS
- The Verge RSS
- Custom configurable URLs

## Related Documents

- [ai-auto-posting.md](./ai-auto-posting.md)
- [../architecture/ai-architecture.md](../architecture/ai-architecture.md)
- [../workflows/ai-auto-posting.md](../workflows/ai-auto-posting.md)
