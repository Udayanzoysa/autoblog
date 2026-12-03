# Project Overview

**AutoBlog** is an editorial publishing platform. **WalletBriefly** is the default brand, with articles about budgeting, saving, and investing. Staff manage the site through an admin portal, and readers browse articles and categories without an account.

## Who uses it

| Role | Access |
| --- | --- |
| Public reader | Published articles, category feeds, and editorial and policy pages |
| Blogger | Sign in and manage posts, categories, and media |
| Super Admin | Blogger capabilities plus user accounts and site-wide branding, theme, and SEO settings |

The [implementation map](./handover/current-implementation-state.md) describes how these permissions are enforced.

## Product scope

Phase 1 covers manual publishing, from drafting a post with TipTap through categorization, media selection, publication, and SEO. The public site renders only published posts. Site settings control the shared branding and presentation. Public search, configurable ad slots, and an admin backup workflow remain open.

Phase 2 specifies AI-assisted drafting and scheduled posting. Its design includes topic settings, job queues, generation workers, and optional RSS ingestion. The [AI module specification](./modules/ai-agent.md) and the [SRS](./SRS.md) record that design.

## Related references

- [Knowledge base home](./README.md)
- [System architecture](./architecture/system-overview.md)
- [Current status](./changelog/current-status.md)
