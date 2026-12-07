# WalletBriefly Deployment on Vercel and Contabo

Serve the Next.js site and admin portal from Vercel at `https://www.walletbriefly.com`. Vercel redirects the apex to `www`. The NestJS API and uploaded media stay on Contabo at `https://api.walletbriefly.com`. Keep DNS at Porkbun and preserve the Contabo Postgres and upload volumes.

The split went live on 2026-12-04. The API, uploaded images, homepage, article pages, sitemap, and admin login page were verified. The web app uses the `www` address for canonical links and sitemap URLs, including when Vercel still supplies the former apex value for `NEXT_PUBLIC_SITE_URL`.

## 1. Configure the Vercel project

Import the AutoBlog GitHub repository into Vercel. Use the **Next.js** framework preset, set the root directory to `apps/web`, and choose **Node.js 22.x**. Keep access to files outside the root enabled so Vercel can read the root workspace manifest and lockfile. Use the default install, build, and output settings. Enable automatic exposure of Vercel system variables so Next builds for Vercel. [Vercel monorepo setup](https://vercel.com/docs/monorepos)

Set these **Production** environment variables in Vercel before deploying.

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://www.walletbriefly.com` |
| `NEXT_PUBLIC_API_URL` | `https://api.walletbriefly.com/api/v1` |

Leave `API_INTERNAL_URL` unset on Vercel. Preview deployments can use the same API for public reads. Test admin sign-in on the production domain because the API allows browser requests from that origin. Database credentials and JWT secrets stay on Contabo. Redeploy after changing public environment variables. [Vercel environment variables](https://vercel.com/docs/environment-variables)

Add both `walletbriefly.com` and `www.walletbriefly.com` in **Settings → Domains**. Set the apex to redirect to `www` and copy the DNS values shown for both names. [Vercel custom domains](https://vercel.com/docs/domains/set-up-custom-domain)

## 2. Point the API hostname to Contabo

Porkbun holds the frontend and API records. During a backend migration, stage and test the replacement before updating the `api` A record. Keep the apex and `www` on their Vercel records. [Porkbun DNS editor](https://kb.porkbun.com/article/68-what-is-dns-and-how-do-i-edit-it)

| Porkbun host | Type | Value |
| --- | --- | --- |
| `api` | A | `84.247.138.71`, the WalletBriefly VPS |
| Blank for the apex | A or the record type shown by Vercel | Exact value provided by the Vercel project |
| `www` | CNAME | Exact value provided by the Vercel project |

The shared Contabo host terminates TLS in Nginx. The dedicated virtual host lives at `/etc/nginx/conf.d/walletbriefly-api.conf` and routes public API and media requests to `127.0.0.1:3301`. The private editorial API is reachable by n8n on the Docker bridge.

Certbot renews the `walletbriefly-api` certificate using the ACME webroot at `/var/www/walletbriefly-acme`. Nginx serves the certificate from `/etc/letsencrypt/live/walletbriefly-api/`. To check renewal for this domain, run `certbot renew --cert-name walletbriefly-api --dry-run`. The deploy hook validates Nginx before reloading it.

## 3. Switch the existing Contabo stack

Use [the Contabo Compose file](../../deploy/docker-compose.contabo.yml) with [the Nginx override](../../deploy/docker-compose.contabo.nginx.yml) in `/opt/autoblog`. The override makes the API available to Nginx on loopback. Both deployment scripts select it when the dedicated Nginx virtual host is present.

Back up the database and uploads using the [existing server backup commands](./server-deployment-guide.md#backups). Keep the current server `deploy/.env`, including its Postgres and JWT values. Set `FRONTEND_URL=https://www.walletbriefly.com` so that API requests from the current Vercel origin pass CORS. [The template](../../deploy/.env.contabo.example) is for a fresh server.

On the shared Contabo VPS, run these commands.

```sh
cd /opt/autoblog
dc() { docker compose -f deploy/docker-compose.contabo.yml -f deploy/docker-compose.contabo.nginx.yml --env-file deploy/.env "$@"; }
dc config --quiet
dc up -d --wait postgres api
curl -fsS https://api.walletbriefly.com/api/v1/health
```

This uses the existing API image. Add `--build` when deploying updated API source. The API runs migrations on startup. Before a VPS cutover, take a PostgreSQL dump and an uploads backup. Preserve the n8n data volume and runtime configuration together so its SQLite database and encrypted credentials can be restored. Pause the source n8n before starting it on the destination. [Editorial automation](./editorial-automation.md)

## 4. Update saved media URLs

Changing `STORAGE_PUBLIC_URL` updates future uploads. Existing records can still point to the old HTTP origin. The old VPS URL is used below. Review the two counts after backing up and after verifying the new API health endpoint.

```sh
docker compose -f deploy/docker-compose.contabo.yml --env-file deploy/.env exec -T postgres \
  sh -ec 'exec psql -X -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' <<'SQL'
BEGIN;
UPDATE media_assets
SET url = replace(url, 'http://77.216.165.57/uploads/', 'https://api.walletbriefly.com/uploads/')
WHERE starts_with(url, 'http://77.216.165.57/uploads/');
UPDATE blog_posts
SET content = replace(content, 'http://77.216.165.57/uploads/', 'https://api.walletbriefly.com/uploads/')
WHERE strpos(content, 'http://77.216.165.57/uploads/') > 0;
ROLLBACK;
SQL
```

This dry run reports the affected row counts and leaves the data intact. Repeat with `COMMIT` after confirming the counts and checking that a known existing asset serves over HTTPS. The update changes only the prior upload URL prefix. File storage keys stay the same.

## 5. Verify and finish the frontend cutover

1. Check that the API health body shows `status: ok` and `database: connected`. Verify an existing image at its HTTPS upload URL.
2. Point the apex and `www` records to the values Vercel supplied. Confirm Vercel reports a valid configuration for both.
3. Open the homepage and a published article on `www`. Check image loading, the HTTPS canonical URL, and `/sitemap.xml`. Sign in at `/admin/login` and verify that the media library can load.
4. Stop the old `autoblog-web` container after the Vercel site works. For later releases, keep using the Contabo Compose file for the backend and the Vercel Git deployment for the frontend.

Before switching media URLs, the previous Contabo configuration can be restored with `docker compose -f deploy/docker-compose.prod.yml --env-file deploy/.env up -d --wait`. After switching media URLs, keep the API and uploads hostname online during any frontend rollback so the saved HTTPS URLs remain reachable.
