# Deployment

## Status

Implemented — live in production:
- **Frontend (`apps/web`)**: Hosted on Vercel at `https://www.walletbriefly.com` — see **[vercel-contabo.md](./vercel-contabo.md)**.
- **Backend API & Uploads (`apps/api`, PostgreSQL, Caddy)**: Hosted on Contabo (`77.216.165.57`) at `https://api.walletbriefly.com`, synced with GitHub (`origin/main`) in `/opt/autoblog`.
- **Full Master Manual & Single-VPS Guide**: See **[../KNOWLEDGE_BASE.md](../KNOWLEDGE_BASE.md)** and **[server-deployment-guide.md](./server-deployment-guide.md)**.

## Production Checklist

- [ ] Set strong `JWT_SECRET`
- [ ] Configure `DATABASE_URL` for production PostgreSQL
- [ ] Set `CORS_ORIGIN` to production frontend URL
- [ ] Enable HTTPS via reverse proxy
- [ ] Set `NODE_ENV=production`
- [ ] Run database migrations
- [ ] Seed Super Admin (first deploy only)
- [ ] Configure persistent volume for `storage/` and `backups/`
- [ ] Set up health check monitoring on `/api/v1/health`
- [ ] Configure log aggregation

## Recommended Architecture

See [../architecture/deployment-architecture.md](../architecture/deployment-architecture.md).

## Build Commands

```bash
# Build backend
cd apps/api && npm run build

# Build frontend
cd apps/web && npm run build
```

## Environment

Use separate environment files or secrets manager for staging and production. Never use development credentials in production.

## Related Documents

- [../development/environment-variables.md](../development/environment-variables.md)
- [monitoring.md](./monitoring.md)
- [backup-and-restore.md](./backup-and-restore.md)
- [WalletBriefly editorial automation](./editorial-automation.md)
