# ADR-003: Local Storage with S3 Adapter Abstraction

## Status

Accepted

## Date

2026-07-27

## Context

Phase 1 requires local file storage for media uploads. Phase 2+ will migrate to AWS S3. Need a design that avoids rewriting media logic during migration.

## Decision

Implement a `StorageService` interface with two adapters:

1. `LocalStorageAdapter` — active in Phase 1
2. `S3StorageAdapter` — stub in Phase 1, implemented in Phase 2

Selection via environment variable:

```env
STORAGE_ADAPTER=local   # Phase 1
STORAGE_ADAPTER=s3      # Phase 2
```

All media operations go through `StorageService` — never direct filesystem calls in business logic.

## Alternatives Considered

- **S3 from day one** — Rejected: adds AWS dependency and cost for Phase 1 development
- **Direct filesystem calls in MediaService** — Rejected: requires full rewrite for S3 migration
- **Cloudinary** — Rejected: third-party dependency not in SRS scope

## Consequences

### Positive

- Phase 1 works without cloud credentials
- S3 migration is adapter swap + file copy script
- MediaService and API contracts unchanged during migration

### Negative

- Small abstraction overhead in Phase 1
- Local storage doesn't scale horizontally without shared volume

## Related Files

- `docs/architecture/storage-architecture.md`
- `docs/modules/media.md`
