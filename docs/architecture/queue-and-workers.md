# Queue and Workers (Phase 2)

## Status

**Not used in Phase 1.** Deferred to Phase 2 for AI auto-posting.

## Planned Stack

| Component | Technology |
|---|---|
| Queue | BullMQ |
| Broker | Redis |
| Workers | NestJS standalone worker process or `@nestjs/bull` |

## Planned Job Types

| Job | Trigger | Duration |
|---|---|---|
| `ai-generate-article` | RSS ingestion or manual trigger | 30s–5min |
| `rss-fetch-feeds` | Cron schedule | 5–30s |
| `publish-approved-post` | Admin approval | < 5s |

## Design Rules

- Slow operations (AI, RSS) **must** run in workers, not HTTP handlers
- Jobs must be idempotent (safe to retry)
- Failed jobs retry with exponential backoff
- Job status visible in admin dashboard (Phase 2)

## Phase 1 Alternative

Phase 1 has no background jobs. Database backup runs synchronously in the backup endpoint (with timeout protection).

## Related Documents

- [ai-architecture.md](./ai-architecture.md)
- [../modules/ai-auto-posting.md](../modules/ai-auto-posting.md)
