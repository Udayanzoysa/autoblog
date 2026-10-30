# Workflow: Database Backup

## Status

Planned.

## Actors

Super Admin only

## Steps

```mermaid
sequenceDiagram
    participant A as Super Admin
    participant W as Admin UI
    participant API as BackupModule
    participant PG as pg_dump
    participant DB as PostgreSQL
    participant FS as Temp Storage

    A->>W: Click "Create Backup"
    W->>API: POST /admin/backup (JWT)
    API->>API: Verify SUPER_ADMIN role
    API->>DB: Insert backup_log status=PENDING
    API->>PG: Execute pg_dump
    alt Success
        PG->>FS: Write dump file
        API->>DB: Update backup_log status=COMPLETED
        API-->>W: { backupId, filename }
        A->>W: Click Download
        W->>API: GET /admin/backup/:id/download
        API-->>W: Stream dump file
    else Failure
        API->>DB: Update backup_log status=FAILED
        API-->>W: 500 BACKUP_FAILED
    end
```

## Business Rules Applied

- BR-007: Super Admin only
- BR-009: Rate limit 2/hour
- BR-010: Backup logged in audit_logs

## Related Modules

- [../modules/backup.md](../modules/backup.md)
- [../operations/backup-and-restore.md](../operations/backup-and-restore.md)
