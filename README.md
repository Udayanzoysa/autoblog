# AutoBlog — Modern Personal Finance & Editorial Blog Platform

AutoBlog (configured out-of-the-box as **WalletBriefly**) is a full-stack, SEO-first editorial blog platform built with **Next.js 16 (App Router)** and **NestJS 11**, backed by **PostgreSQL 16 + Prisma ORM**.

It includes a fast, responsive public reading experience, Google AdSense & YMYL compliance pages, and a full **Admin Portal** featuring a **Branding, Theme & SEO Customization Studio**, rich-text post authoring, category management, media library, and role-based access control.

---

## ✨ Key Features

- **Public Reading Site (`apps/web`)**:
  - High-performance Next.js App Router pages with dynamic CSS custom properties for instant theme switching (Dark / Light / System).
  - Featured Hero article, category feeds, table of contents (`ArticleToc`), reading time estimation, newsletter widget, trending tags, and partner/sponsored callout cards.
- **Branding, Theme & SEO Studio (`/admin/settings`)**:
  - **Brand Identity**: Customize blog title, tagline, header logo, and browser favicon with direct upload or media library selection.
  - **One-Click Theme Presets & Custom Colors**: 6 built-in presets (*Emerald Wealth*, *Lavender Midnight*, *Sovereign Gold*, *Wall Street Paper*, *Nordic Fintech*, *Oceanic Capital*) plus custom hex pickers for Accent, Background, Surface, Text, and Muted Text, and button style/radius controls.
  - **Live Blog Preview**: Real-time interactive preview card inside the admin portal.
  - **Global SEO & Basic Meta Tags**: Configure default SEO meta title, meta description, keywords, Open Graph social image, and live Google SERP preview.
- **Google AdSense & YMYL Readiness**:
  - Dedicated trust and compliance pages: **About & Editorial Policy** (`/about`), **Contact Us** (`/contact`), **Privacy Policy** with DoubleClick DART cookie disclosure (`/privacy-policy`), and **Terms & Financial Disclaimer** (`/terms`).
  - Built-in `/ads.txt` endpoint, automatic `<meta name="google-adsense-account">` injection, and `adsbygoogle.js` script loading when `NEXT_PUBLIC_ADSENSE_CLIENT_ID` is configured.
  - Dynamic `/sitemap.xml`, `/robots.txt`, canonical URLs, Open Graph/Twitter cards, and `@graph` JSON-LD (`WebSite`, `Organization`, `Article`, `BreadcrumbList`).
- **Editorial Admin Portal (`/admin`)**:
  - **Posts Management**: Create, edit, draft, publish, unpublish, and delete articles with custom SEO slugs, rich HTML sanitization,featured images, and per-post SEO fields.
  - **Categories & Media Library**: Full CRUD for categories (with deletion protection for categories in use) and local/S3-ready media asset uploads.
  - **Role-Based Access Control (RBAC)**: `SUPER_ADMIN` (full access to users, branding, and site settings) and `BLOGGER` (content and media authoring) roles secured with Passport JWT.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS |
| **Backend API** | NestJS 11, TypeScript, Passport JWT, `class-validator`, `sanitize-html`, Helmet |
| **Database** | PostgreSQL 16 (Portable local binary or Docker) + Prisma ORM 7 |
| **Storage** | Local filesystem (`/uploads`) with S3-ready storage adapter abstraction |

---

## Local Development

The [local setup guide](./docs/development/local-setup.md) walks through installing dependencies, configuring PostgreSQL, applying migrations, seeding demo content, and starting the API and web apps in separate terminals. Use a current Node.js 22.x release.

With the local stack running, open [the public site](http://localhost:3000), [the admin login](http://localhost:3000/admin/login), or [the API health check](http://localhost:3001/api/v1/health).

---

## 📁 Repository Structure

```text
autoblog/
├── apps/
│   ├── api/                  # NestJS 11 REST API + Prisma schema & seed
│   │   ├── prisma/           # schema.prisma, migrations, seed.ts
│   │   └── src/              # Auth, BlogPosts, Categories, Media, SiteSettings, Users
│   └── web/                  # Next.js 16 App Router (Public site + Admin portal)
│       ├── public/           # Static assets & ads.txt
│       └── src/
│           ├── app/          # (public) routes, admin routes, sitemap.ts, robots.ts
│           ├── components/   # Public UI & Admin Studio components
│           └── lib/          # API client, SEO helpers, theme CSS variable mapper
├── docs/                     # Project wiki (SRS, architecture, API docs, ADRs)
├── scripts/
│   └── pg.mjs                # Portable PostgreSQL 16 manager (setup/start/stop/status)
├── storage/                  # Local uploaded media files (gitignored)
├── docker-compose.yml        # Optional Docker PostgreSQL 16 service
└── package.json              # Monorepo workspace scripts
```

---

## 📜 Common Scripts

| Command | Description |
|---|---|
| `npm run dev:api` | Start the NestJS API in watch mode (`port 3001`) |
| `npm run dev:web` | Start the Next.js web app (`port 3000`) |
| `npm run db:up` | Start the portable PostgreSQL instance |
| `npm run db:down` | Stop the portable PostgreSQL instance |
| `npm run db:status` | Check if PostgreSQL is accepting connections |
| `npm run db:migrate` | Apply Prisma database migrations |
| `npm run db:seed` | Seed a fresh database with a Super Admin, categories, branding, and sample posts |
| `npm run db:studio` | Open Prisma Studio GUI |
| `npm run build` | Build all workspaces for production |
| `npm run lint` | Run ESLint across all workspaces |
| `npm run test:e2e -w @autoblog/api` | Run the API health smoke test against a local database |

---

## 📚 Documentation

Start with the [AutoBlog knowledge base](./docs/README.md) for the implementation map, architecture, API, database, deployment, and project status.
