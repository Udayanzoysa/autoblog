# Current Project Status

Reviewed against the working tree and production on **2026-12-07**.

## Implemented

- Public site branded as WalletBriefly by default, with article and category feeds, editorial and policy pages, canonical URLs, social metadata, structured data, and sitemap generation.
- JWT sign-in and role-based access to the admin portal. Posts, categories, and the media library are available to staff. User management and the branding, theme, and SEO studio require Super Admin.
- Editorial draft, publish, and unpublish workflows, with rich text editing, media selection, and permanent redirects for renamed slugs.
- Prisma migrations, demo seed, local media storage, and internal audit records for selected actions.
- Conditional AdSense script and account metadata. The checked-in `ads.txt` asset has a placeholder publisher ID.
- The WalletBriefly editorial API and admin queue are live on Contabo and Vercel. Both configured reviewers have active Blogger accounts with verified access to the Editorial Queue. [Editorial workflow](../workflows/ai-auto-posting.md)
- n8n 2.50.7 is installed on Contabo and bound to loopback. The private API, OpenAI research, and Gmail delivery and attachment processing have passed live manual tests. The first draft's cover was saved and both reviewers received the revised draft. [n8n setup](../operations/editorial-automation.md#connect-n8n)

## Open work

- Public search. The `/search` page is a placeholder. The admin post list has its own search filter.
- Configurable ad slots, app-managed backups, newsletter signup, and broader automated coverage.
- The first draft was approved for 08:00 on 2026-12-08 (Asia/Colombo). It was still private on the last check. The publisher and all three n8n schedules were disabled at the last server check. Contabo SSH timed out during activation while the public API remained healthy. Activation and live verification of both slots are pending. [Editorial automation runbook](../operations/editorial-automation.md)
- RSS ingestion and the deferred queue worker design.
- Production S3 uploads. The adapter interface is present and the S3 adapter is a stub.

## Checkout and deployment status

The storage implementation and production Compose files are tracked. See [local setup](../development/local-setup.md) and the [server deployment guide](../operations/server-deployment-guide.md).

WalletBriefly serves its frontend on Vercel and its HTTPS API, database, and uploads on Contabo. The apex redirects to `www`. See the [split deployment runbook](../operations/vercel-contabo.md).

See the [implementation map](../handover/current-implementation-state.md) for entry points and the [pending feature list](./pending-features.md) for more detail.
