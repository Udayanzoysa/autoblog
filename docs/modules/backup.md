# Module: Backup

## Status

Planned — not implemented.

## Purpose

Allow Super Admin to trigger and download PostgreSQL database backups.

## Scope

| In Scope (Phase 1) | Out of Scope |
|---|---|
| On-demand backup trigger | Automated scheduled backups |
| Secure download | Cloud backup storage (S3) |
| Backup operation logging | Point-in-time recovery |
| | Media file backup (documented separately) |

## Backend Files (Planned)

```text
apps/api/src/backup/
├── backup.module.ts
├── backup.controller.ts
├── backup.service.ts
├── entities/backup-log.entity.ts
└── dto/
```

## API Endpoints

| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| POST | `/api/v1/admin/backup` | JWT | SUPER_ADMIN | Trigger backup |
| GET | `/api/v1/admin/backup` | JWT | SUPER_ADMIN | List backup history |
| GET | `/api/v1/admin/backup/:id/download` | JWT | SUPER_ADMIN | Download backup file |

## Backup Process

1. Super Admin clicks "Create Backup" in admin portal
2. API verifies JWT + SUPER_ADMIN role
3. `pg_dump` executed against `DATABASE_URL`
4. Dump saved to temporary directory (`BACKUP_PATH`)
5. `BackupLog` record created (status, filename, size, triggeredBy)
6. Super Admin downloads file
7. Temporary file auto-deleted after configurable TTL (e.g., 24h)

## BackupLog Entity Fields

| Field | Type | Notes |
|---|---|---|
| id | UUID | |
| filename | string | Generated dump filename |
| sizeBytes | integer | |
| status | enum | PENDING, COMPLETED, FAILED |
| triggeredById | UUID FK | → User |
| errorMessage | text | If failed |
| createdAt | timestamp | |
| expiresAt | timestamp | Auto-cleanup time |

## Business Rules

- BR-007: Only Super Admin can trigger/download backups
- Rate limit: 2 backup requests per hour per user
- Failed backups logged with error message
- Backup files never stored permanently on server

## Security

- Backup endpoint requires authentication
- Download requires valid JWT
- Backup files contain all DB data — treat as highly sensitive
- Do not log backup file contents

## Related Documents

- [../operations/backup-and-restore.md](../operations/backup-and-restore.md)
- [../workflows/database-backup.md](../workflows/database-backup.md)

## Acceptance Criteria

- [ ] Super Admin can trigger backup from admin portal
- [ ] Backup file downloads successfully
- [ ] Non-admin users cannot access backup endpoints
- [ ] Failed backups show actionable error message
- [ ] Backup operations logged in BackupLog
