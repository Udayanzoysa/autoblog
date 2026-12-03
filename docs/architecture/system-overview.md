# System Architecture

AutoBlog has a Next.js web app and a NestJS API. PostgreSQL stores editorial data, user accounts, media metadata, and site settings. The local storage adapter keeps the uploaded file contents on disk.

```mermaid
flowchart LR
    Reader[Public reader] --> Web[Next.js web app]
    Staff[Admin browser] --> Web
    Web -->|Server-side content reads| API[NestJS REST API]
    Staff -->|Bearer JWT for admin actions| API
    API -->|Prisma with PostgreSQL adapter| DB[(PostgreSQL)]
    API -->|Storage service| Media[(Local uploads)]
```

## Request flows

| Flow | Implementation |
| --- | --- |
| Public page | The web server fetches published content and site settings through the public API and renders the page with metadata. [Public API client](../../apps/web/src/lib/content-api.ts) |
| Admin action | The portal sends the JWT with the request. The API checks the account and route permissions before applying changes. [Admin API client](../../apps/web/src/lib/admin-api.ts) · [Authentication module](../../apps/api/src/auth/) |
| Upload | The API accepts a multipart request, writes the file through the storage service, and records its URL and metadata in PostgreSQL. [Media service](../../apps/api/src/media/media.service.ts) |
| Slug change | Post and category services record previous slugs. On article and category requests, Next.js checks the redirect endpoint and returns a 301 for a mapped slug. [Redirect middleware](../../apps/web/src/middleware.ts) |
| Production routing | Caddy routes `/api/*` and `/uploads/*` to NestJS and other requests to Next.js. The web server uses `API_INTERNAL_URL` inside the Compose network, while the browser uses `NEXT_PUBLIC_API_URL`. [Caddy routes](../../deploy/Caddyfile) · [Compose file](../../deploy/docker-compose.prod.yml) |

See the [implementation map](../handover/current-implementation-state.md) for feature entry points and [server deployment](../operations/server-deployment-guide.md) for the container lifecycle. [SRS](../SRS.md), [AI architecture](./ai-architecture.md), and [queue and worker design](./queue-and-workers.md) cover planned systems.
