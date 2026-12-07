# Current Project Status

Reviewed against the working tree and production on **2026-12-08**.

## Implemented

- Public site branded as WalletBriefly by default, with article and category feeds, editorial and policy pages, canonical URLs, social metadata, structured data, and sitemap generation.
- JWT sign-in and role-based access to the admin portal. Posts, categories, and the media library are available to staff. User management and the branding, theme, and SEO studio require Super Admin.
- Editorial draft, publish, and unpublish workflows, with rich text editing, media selection, and permanent redirects for renamed slugs.
- Prisma migrations, demo seed, local media storage, and internal audit records for selected actions.
- Conditional AdSense script and account metadata. The checked-in `ads.txt` asset has a placeholder publisher ID.
- The WalletBriefly editorial API and admin queue are live on Contabo and Vercel. The production publisher is enabled for the 08:00 and 20:00 Asia/Colombo slots. An authorized reviewer must approve the current revision after both delivery records exist. [Editorial workflow](../workflows/ai-auto-posting.md)
- All three n8n schedules are active on Contabo. Research runs at 05:00 and 17:00 Asia/Colombo. The email delivery and image reply workflows run every five minutes and have each recorded a successful scheduled execution. OpenAI research, live Gmail delivery, and a real image reply were verified before activation. [n8n setup](../operations/editorial-automation.md#connect-n8n)
- The WalletBriefly API, PostgreSQL, uploads, and n8n now run on Contabo at `84.247.138.71`. Porkbun points the API hostname to the new address. Production checks verified the homepage, sitemap, eight published articles and cover images, staff sign-in, and all three n8n schedules. [Vercel and Contabo deployment](../operations/vercel-contabo.md)

## Open work

- Public search. The `/search` page is a placeholder. The admin post list has its own search filter.
- Configurable ad slots, app-managed backups, newsletter signup, and broader automated coverage.
- The first draft retained its approved 08:00 slot on 2026-12-08 (Asia/Colombo) after the VPS move. Verification of a scheduled research run and a public article and sitemap entry for each publication slot is pending. [Editorial automation runbook](../operations/editorial-automation.md)
- RSS ingestion and the deferred queue worker design.
- Production S3 uploads. The adapter interface is present and the S3 adapter is a stub.

## Checkout and deployment status

The storage implementation and production Compose files are tracked. See [local setup](../development/local-setup.md) and the [server deployment guide](../operations/server-deployment-guide.md).

WalletBriefly serves its frontend on Vercel and its HTTPS API, database, and uploads on Contabo. The apex redirects to `www`. See the [split deployment runbook](../operations/vercel-contabo.md).

See the [implementation map](../handover/current-implementation-state.md) for entry points and the [pending feature list](./pending-features.md) for more detail.
