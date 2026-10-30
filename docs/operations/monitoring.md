# Monitoring

## Status

Planned — optional for Phase 1 local development.

## Health Check

`GET /api/v1/health` should return:

```json
{
  "status": "ok",
  "database": "connected",
  "timestamp": "2026-07-27T00:00:00Z"
}
```

## Recommended Monitoring (Production)

| Metric | Tool (Suggested) |
|---|---|
| Uptime | UptimeRobot, Pingdom |
| Error tracking | Sentry |
| Logs | Docker logs, Loki, or cloud logging |
| DB health | PostgreSQL metrics |

## Alerts

Configure alerts for:

- Health check failures
- High API error rate (5xx)
- Database connection failures
- Disk space on storage volume
- Failed backup operations

## Related Documents

- [deployment.md](./deployment.md)
- [../architecture/security-architecture.md](../architecture/security-architecture.md)
