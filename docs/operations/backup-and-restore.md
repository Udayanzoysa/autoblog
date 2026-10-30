# Backup and Restore

## Status

Planned — backup module not implemented.

## On-Demand Backup (Admin)

Super Admin triggers backup via admin portal or API:

```http
POST /api/v1/admin/backup
Authorization: Bearer <token>
```

Download:

```http
GET /api/v1/admin/backup/:id/download
Authorization: Bearer <token>
```

See [../workflows/database-backup.md](../workflows/database-backup.md).

## Manual Backup (Development)

```bash
pg_dump $DATABASE_URL > autoblog-backup-$(date +%Y%m%d).sql
```

## Restore Procedure

```bash
# 1. Stop API to prevent writes
# 2. Restore database
psql $DATABASE_URL < autoblog-backup-20260727.sql

# 3. Restart API
# 4. Verify health check
curl http://localhost:3001/api/v1/health
```

## Media Files

Database backup does **not** include uploaded media files.

Media backup strategy:

- Copy `storage/` directory separately
- Or migrate to S3 (Phase 2) with bucket versioning

## Production Recommendations

- Schedule automated daily PostgreSQL backups (cron or managed DB backups)
- Store backups off-server (separate disk or cloud storage)
- Test restore procedure quarterly
- Define RPO/RTO targets before production launch

## Related Documents

- [../modules/backup.md](../modules/backup.md)
- [../workflows/database-backup.md](../workflows/database-backup.md)
