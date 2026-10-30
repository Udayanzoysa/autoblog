# Module: Media

## Status

Implemented — local storage adapter, admin API, media library UI, and pickers
in the post editor (featured image + TipTap inline images).

## Purpose

Upload, store, and manage images and attachment files for blog content.

## Scope

| In Scope (Phase 1) | Out of Scope |
|---|---|
| Image upload (JPEG, PNG, WebP, GIF) | Video hosting |
| Document attachments (PDF) | Image editing/cropping |
| Media library listing | CDN integration |
| Local filesystem storage | S3 upload (Phase 2 — stub adapter exists) |
| Public URL serving at `/uploads/*` | |

## Files

```text
apps/api/src/storage/
├── storage.module.ts
├── storage.service.ts
├── storage.types.ts
└── adapters/
    ├── local-storage.adapter.ts
    └── s3-storage.adapter.ts    # Phase 2 stub

apps/api/src/media/
├── media.module.ts
├── media.controller.ts
├── media.service.ts
└── dto/

apps/web/src/app/admin/(protected)/media/page.tsx
apps/web/src/components/admin/MediaPicker.tsx
```

## API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/v1/admin/media` | JWT | List media assets (`type`, `search`, pagination) |
| POST | `/api/v1/admin/media` | JWT | Upload file (multipart field `file`) |
| GET | `/api/v1/admin/media/:id` | JWT | Get asset metadata |
| DELETE | `/api/v1/admin/media/:id` | JWT | Delete asset |
| GET | `/uploads/*` | Public | Serve stored files |

## Upload Constraints

| Constraint | Value |
|---|---|
| Max image size | `MAX_UPLOAD_SIZE_MB` (default 10) |
| Max document size | 25 MB |
| Allowed image types | `image/jpeg`, `image/png`, `image/webp`, `image/gif` |
| Allowed doc types | `application/pdf` |

## Business Rules

- BR-005: every upload creates a `MediaAsset` row with metadata
- UUID filename on disk — never the original filename
- Deleting media featured on a published post returns `409 MEDIA_IN_USE`
- Draft featured-image FKs are cleared via Prisma `onDelete: SetNull`
- Executable / unknown MIME types return `415 INVALID_FILE_TYPE`

## Related Documents

- [../architecture/storage-architecture.md](../architecture/storage-architecture.md)
- [blog-posts.md](./blog-posts.md)

## Acceptance Criteria

- [x] Admin can upload images via the admin portal
- [x] Uploaded images appear in the media library
- [x] Images can be set as featured image on posts
- [x] Invalid file types rejected with clear error
- [x] Files served via stable public URLs
- [x] TipTap Image button opens the media picker
