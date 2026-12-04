# Current Project Status

Reviewed against the working tree on **2026-12-04**.

## Implemented

- Public site branded as WalletBriefly by default, with article and category feeds, editorial and policy pages, canonical URLs, social metadata, structured data, and sitemap generation.
- JWT sign-in and role-based access to the admin portal. Posts, categories, and the media library are available to staff. User management and the branding, theme, and SEO studio require Super Admin.
- Editorial draft, publish, and unpublish workflows, with rich text editing, media selection, and permanent redirects for renamed slugs.
- Prisma migrations, demo seed, local media storage, and internal audit records for selected actions.
- Conditional AdSense script and account metadata. The checked-in `ads.txt` asset has a placeholder publisher ID.
- WalletBriefly's review-gated automation is implemented in the working tree and verified locally. It stages researched drafts, sends each revision to two reviewers through n8n, accepts a reply image, and publishes approved revisions at 08:00 or 20:00 Asia/Colombo. The API publisher ships with its enable flag off. [Editorial workflow](../workflows/ai-auto-posting.md)

## Open work

- Public search. The `/search` page is a placeholder. The admin post list has its own search filter.
- Configurable ad slots, app-managed backups, newsletter signup, and broader automated coverage.
- Live editorial automation activation. Deploy the API and admin updates, connect the dedicated Gmail mailbox and OpenAI in n8n, and verify both production slots. Search Console metrics are optional inputs for topic selection. [Editorial automation runbook](../operations/editorial-automation.md)
- RSS ingestion and the deferred queue worker design.
- Production S3 uploads. The adapter interface is present and the S3 adapter is a stub.

## Checkout and deployment status

The storage implementation and production Compose files are tracked. See [local setup](../development/local-setup.md) and the [server deployment guide](../operations/server-deployment-guide.md).

WalletBriefly serves its frontend on Vercel and its HTTPS API, database, and uploads on Contabo. The apex redirects to `www`. See the [split deployment runbook](../operations/vercel-contabo.md).

See the [implementation map](../handover/current-implementation-state.md) for entry points and the [pending feature list](./pending-features.md) for more detail.
