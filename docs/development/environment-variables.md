# Environment Variables

Create local files from the [root template](../../.env.example) and [API template](../../apps/api/.env.example). Keep private values in the local environment. The [production template](../../deploy/.env.example) provides the inputs for the Compose stack.

## Database and API

| Variable | Use |
| --- | --- |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `POSTGRES_PORT` | Local database connection values. Docker reads the root `.env`. The portable script reads its process environment. |
| `DATABASE_URL` | Required for Prisma CLI and the Nest API. The sample connects to PostgreSQL on `127.0.0.1:5433`. |
| `PORT`, `CORS_ORIGIN` | API port (default 3001) and allowed web origin (default `http://localhost:3000`). |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Required JWT signing secret and token lifetime (default `24h`). |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | Initial Super Admin details used by the seed. Use the first two for first-time sign-in. |
| `STORAGE_ADAPTER` | Use `local`. S3 is a stub. |
| `STORAGE_PATH`, `STORAGE_PUBLIC_URL` | File root and public upload URL base. Default from the API workspace is `../../storage` and `http://localhost:<PORT>/uploads`. |
| `MAX_UPLOAD_SIZE_MB` | Image limit, default 10 MB. PDF and multipart limits are set separately in code. |
| `TRUST_PROXY`, `THROTTLE_SKIP_PRIVATE_IPS` | Compose supplies these for Caddy and internal server-side API requests. |
| `BACKUP_PATH` | Reserved for the planned app-managed backup workflow. |
| `EDITORIAL_WORKFLOW_KEY` | Optional secret for the private n8n editorial endpoints. Set the same value in the API and n8n Header Auth credential. An empty value disables integration requests. |
| `EDITORIAL_REVIEWERS` | Comma-separated email addresses for draft delivery and approval. Reviewers need active staff accounts with matching email addresses. |
| `EDITORIAL_PUBLISH_ENABLED` | Enable scheduled publication by setting `true` on the API. Defaults to `false`. See the [editorial automation runbook](../operations/editorial-automation.md). |

## Web

| Variable | Use |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Browser API URL, default `http://localhost:3001/api/v1`. |
| `NEXT_PUBLIC_SITE_URL` | Site origin used by canonical metadata and the sitemap, default `http://localhost:3000`. |
| `API_INTERNAL_URL` | Optional server-to-server API URL. Compose uses `http://api:3001/api/v1`. |
| `NEXT_PUBLIC_ADSENSE_CLIENT_ID` | Optional. Enables the AdSense script and account metadata. Update the publisher entry in [the static ads.txt file](../../apps/web/public/ads.txt) separately. |
| `CONTACT_EMAIL` | Optional public inbox displayed on the Contact page. Set it to a real address that accepts reader and partnership inquiries. |

The production web image receives `NEXT_PUBLIC_*` values at build time. Rebuild the web image when they change. See [server deployment](../operations/server-deployment-guide.md).
