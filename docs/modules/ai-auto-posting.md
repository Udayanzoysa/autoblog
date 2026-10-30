# Module: AI Auto-Posting (Legacy Alias)

> **Use [ai-agent.md](./ai-agent.md) as the primary module documentation.**

This file exists for backward compatibility with earlier wiki references.

## Status

**Phase 2** — fully specified in [ai-agent.md](./ai-agent.md).

## Summary

The AI Agent module handles:

- Topic & prompt ingestion
- Generation parameters (audience, niche angles, monetization hooks)
- Batch cluster generation (5+ posts per seed)
- BullMQ background workers + NestJS cron scheduler
- Auto-publishing to `blog_posts` PostgreSQL table

See [ai-agent.md](./ai-agent.md) for complete specification.
