# Workflow: Media Upload

## Status

Planned.

## Actors

Super Admin / Blogger

## Steps

```mermaid
sequenceDiagram
    participant A as Admin
    participant W as Admin UI
    participant API as MediaModule
    participant S as StorageService
    participant FS as Local Filesystem
    participant DB as PostgreSQL

    A->>W: Select file in media library
    W->>API: POST /admin/media (multipart)
    API->>API: Validate MIME type + size
    alt Invalid file
        API-->>W: 415 INVALID_FILE_TYPE
    else Valid
        API->>S: upload(buffer, uuid-key, mime)
        S->>FS: Write file to storage/images/YYYY/MM/
        FS-->>S: OK
        S-->>API: publicUrl
        API->>DB: Insert media_assets record
        DB-->>API: MediaAsset
        API-->>W: { id, url, ... }
        W-->>A: Show in media library
    end
```

## Business Rules Applied

- BR-005: DB record created for every upload
- Executable files rejected
- UUID filename on disk

## Related Modules

- [../modules/media.md](../modules/media.md)
- [../architecture/storage-architecture.md](../architecture/storage-architecture.md)
