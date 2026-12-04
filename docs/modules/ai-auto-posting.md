# Module: AI Auto-Posting (Legacy Alias)

> **Use the [WalletBriefly editorial workflow](../workflows/ai-auto-posting.md) for the current implementation.**

This file exists for backward compatibility with earlier wiki references.

## Status

The current implementation uses n8n and a review-gated API scheduler. See [ai-agent.md](./ai-agent.md) for the earlier Phase 2 design.

## Summary

The earlier design proposed:

- Topic & prompt ingestion
- Generation parameters (audience, niche angles, monetization hooks)
- Batch cluster generation (5+ posts per seed)
- BullMQ background workers + NestJS cron scheduler
- Auto-publishing to `blog_posts` PostgreSQL table

See [ai-agent.md](./ai-agent.md) for complete specification.
