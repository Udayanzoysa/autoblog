# Module: Audit Logs

## Status

Planned — not implemented (minimal scope in Phase 1).

## Purpose

Record critical administrative actions for security and operational traceability.

## Scope (Phase 1 – Minimal)

Log these actions only:

| Action | Trigger |
|---|---|
| Admin login (success) | AuthService.login |
| Admin login (failure) | AuthService.login |
| Backup triggered | BackupService.create |
| Backup failed | BackupService.create |
| User created | UsersService.create |
| User deleted | UsersService.delete |
| Post deleted | BlogPostsService.delete |

## Backend Files (Planned)

```text
apps/api/src/audit-logs/
├── audit-logs.module.ts
├── audit-logs.service.ts
├── entities/audit-log.entity.ts
└── (no public controller in Phase 1)
```

## AuditLog Entity Fields

| Field | Type | Notes |
|---|---|---|
| id | UUID | |
| userId | UUID FK | Nullable for failed logins |
| action | string | e.g., LOGIN_SUCCESS, BACKUP_TRIGGERED |
| entity | string | e.g., User, BlogPost, Backup |
| entityId | UUID | Nullable |
| metadata | JSONB | Additional context |
| ipAddress | string | |
| createdAt | timestamp | |

## Business Rules

- Audit logs are append-only — never edited or deleted by admins
- Do not log passwords or JWT tokens
- Do not log full backup file contents

## Phase 2 Enhancements

- Admin UI to view/search audit logs
- Export audit logs as CSV
- Log post publish/unpublish events
- Log ad configuration changes

## Related Documents

- [authentication.md](./authentication.md)
- [backup.md](./backup.md)
- [../architecture/security-architecture.md](../architecture/security-architecture.md)

## Acceptance Criteria

- [ ] Failed login attempts logged
- [ ] Backup operations logged
- [ ] User creation/deletion logged
- [ ] Sensitive data not included in log metadata
