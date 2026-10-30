# Storage Architecture

## Status

Implemented for Phase 1 (local adapter). S3 adapter is a failing stub until Phase 2.

## Phase 1: Local Filesystem

Media files stored on the server under a configurable base path (`STORAGE_PATH`).

```text
storage/
├── images/
│   └── 2026/
│       └── 07/
│           └── {uuid}.{ext}
└── attachments/
    └── 2026/
        └── 07/
            └── {uuid}.{ext}
```

## Adapter Pattern

All storage operations go through a `StorageService` interface:

`StorageService` builds UUID keys and public URLs; the injected `STORAGE_ADAPTER`
handles the bytes:

| Adapter | Phase | Status |
|---|---|---|
| `LocalStorageAdapter` | 1 | Implemented |
| `S3StorageAdapter` | 2 | Stub — throws until implemented |

## Configuration

| Variable | Description |
|---|---|
| `STORAGE_PATH` | Base directory for uploads |
| `STORAGE_PUBLIC_URL` | Base URL for serving files |
| `MAX_UPLOAD_SIZE_MB` | Max file size (default: 10) |
| `ALLOWED_MIME_TYPES` | Comma-separated allowed types |

## Upload Flow

1. Admin uploads file via `POST /api/v1/admin/media`
2. NestJS validates MIME type and size
3. File saved via `LocalStorageAdapter`
4. `MediaAsset` record created in PostgreSQL
5. Public URL returned to admin UI

## Serving Files

NestJS mounts the storage root at `/uploads/*` in `main.ts` (outside the
`/api/v1` prefix). `STORAGE_PUBLIC_URL` is optional and defaults to
`http://localhost:{PORT}/uploads`. Helmet CORP is set to `cross-origin` so the
Next.js origin can embed the images.

## Security

- Validate MIME type server-side (not just extension)
- Block executable types (`.exe`, `.sh`, `.php`, etc.)
- Generate UUID filenames — never use original filename on disk
- Store outside web root where possible

## Phase 2: AWS S3 Migration

1. Implement `S3StorageAdapter`
2. Add env vars: `AWS_S3_BUCKET`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`
3. Migration script to copy local files to S3
4. Switch `STORAGE_ADAPTER=s3` in production

See [../decisions/ADR-003-local-storage-with-s3-abstraction.md](../decisions/ADR-003-local-storage-with-s3-abstraction.md).

## Related Documents

- [../modules/media.md](../modules/media.md)
- [../workflows/media-upload.md](../workflows/media-upload.md)
