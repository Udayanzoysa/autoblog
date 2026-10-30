# AutoBlog — Modern Personal Finance & Editorial Blog Platform

AutoBlog (configured out-of-the-box as **WealthCompass**) is a full-stack, SEO-first editorial blog platform built with **Next.js 16 (App Router)** and **NestJS 11**, backed by **PostgreSQL 16 + Prisma ORM**.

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

## 🚀 Quick Start (Local Development)

### Prerequisites
- **Node.js** `>= 20.0.0`
- **PostgreSQL** (No Docker or admin install required — the repo includes a zero-admin portable PostgreSQL setup script for Windows, or you can use Docker).

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/Udayanzoysa/autoblog.git
cd autoblog
npm install
```

### 2. Configure Environment Variables

Copy the example environment files for the root, API, and Web workspaces:

```bash
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

*(On Windows PowerShell, you can use `Copy-Item` instead of `cp`.)*

### 3. Initialize & Start the Database

**Option A — Portable PostgreSQL (Windows, no Docker required):**
```bash
# First time only — downloads and initializes portable PostgreSQL 16 in .postgres/ on port 5433
node scripts/pg.mjs setup

# On subsequent sessions, start or check the database:
npm run db:up
npm run db:status
```

**Option B — Docker Compose:**
```bash
npm run db:up:docker
```

### 4. Run Database Migrations & Seed Sample Content

Seeds the Super Admin account, **WealthCompass** site settings, 8 personal finance categories, 6 hero images, and 8 sample personal finance articles:

```bash
npm run db:migrate
npm run db:seed
```

### 5. Start the Development Servers

Run the API and Web servers in two separate terminals (or run `npm run dev` to launch both):

```bash
# Terminal 1 — NestJS API (http://localhost:3001/api/v1)
npm run dev:api

# Terminal 2 — Next.js Web App (http://localhost:3000)
npm run dev:web
```

---

## 🔗 Local Service URLs & Default Credentials

| Service | URL | Notes |
|---|---|---|
| **Public Blog** | [http://localhost:3000](http://localhost:3000) | Homepage, Categories, Articles |
| **Admin Portal** | [http://localhost:3000/admin](http://localhost:3000/admin) | Dashboard, Posts, Categories, Media, Users |
| **Branding & Theme Studio** | [http://localhost:3000/admin/settings](http://localhost:3000/admin/settings) | Logo, Colors, Theme Presets, SEO Meta Tags |
| **REST API** | `http://localhost:3001/api/v1` | NestJS Backend API |
| **Sitemap / Robots / Ads.txt** | `/sitemap.xml`, `/robots.txt`, `/ads.txt` | SEO & AdSense crawlers |

**Default Super Admin Login (`apps/api/.env`):**
- **Email:** `admin@autoblog.local`
- **Password:** `ChangeMe123!`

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
| `npm run dev` | Start both API and Web dev servers |
| `npm run dev:api` | Start the NestJS API in watch mode (`port 3001`) |
| `npm run dev:web` | Start the Next.js web app (`port 3000`) |
| `npm run db:up` | Start the portable PostgreSQL instance |
| `npm run db:down` | Stop the portable PostgreSQL instance |
| `npm run db:status` | Check if PostgreSQL is accepting connections |
| `npm run db:migrate` | Apply Prisma database migrations |
| `npm run db:seed` | Seed Super Admin, categories, branding, and sample posts |
| `npm run db:studio` | Open Prisma Studio GUI |
| `npm run build` | Build all workspaces for production |
| `npm run lint` | Run ESLint across all workspaces |
| `npm run test` | Run unit tests across all workspaces |

---

## 📚 Documentation

Comprehensive architecture, API, database, and operational documentation is available in [`docs/README.md`](./docs/README.md).
