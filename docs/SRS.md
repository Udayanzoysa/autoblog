# Software Requirements Specification (SRS)

## AutoBlog – Modern Tech Blog Platform

**Document Standard:** ISO/IEC/IEEE 29148  
**Document Version:** 1.2  
**Document Status:** Draft  
**Primary Purpose:** Software Development Guide  
**Prepared Date:** July 2026  
**Project Phase:** Phase 1 (Core Platform) + Phase 2 (AI Agent — Specified)

---

## 1. Introduction

### 1.1 Purpose

This Software Requirements Specification defines the complete functional and non-functional requirements for **AutoBlog**, a high-performance, SEO-optimized tech blog web application.

This document is intended to guide:

- Product owners
- Software architects
- Frontend developers
- Backend developers
- Quality assurance engineers
- UI/UX designers
- DevOps engineers
- System administrators
- Content editors and bloggers
- Business stakeholders

The document shall be used as the primary reference for system design, implementation, testing, deployment, and future maintenance.

### 1.2 Product Scope

**Phase 1** focuses on core blogging functionality, a clean and intuitive user interface, secure Master Super Admin controls, database backup mechanisms, local image and attachment handling, and clean developer documentation.

**Phase 2** introduces the **AI Agent & Automated Auto-Posting Module** — administrators configure topics, generation parameters, cluster batches, and cron-based publishing schedules; background workers generate and publish SEO-optimized content automatically.

### Dual System Architecture

AutoBlog operates as two complementary content systems:

| System | Phase | Purpose |
|---|---|---|
| **Manual Blog Management Module** | Phase 1 | Human-authored content via rich text editor, custom slugs, Draft/Published status, categories, and media/attachments |
| **AI Agent & Auto-Posting Module** | Phase 2 | Automated topic-driven content generation, batch cluster posts, and scheduled publishing via BullMQ workers |

Both systems write to the same `blog_posts` PostgreSQL table and share categories, media, SEO, and public rendering pipelines.

The platform shall consist of:

1. **Public Reader Website** – Responsive Next.js frontend for browsing, searching, and reading tech articles
2. **Admin Portal** – Secure management interface for content, media, users, ads, and system operations
3. **Backend API** – NestJS REST API serving the public site and admin portal
4. **Media Storage Service** – Internal server storage for images and attachments (S3-ready architecture)
5. **Database Backup Utility** – Administrative tool for PostgreSQL export and download
6. **Documentation Module** – Dedicated `docs/` directory with setup, API, and architecture guides
7. **AI Agent Module (Phase 2)** – Topic/prompt ingestion, LLM generation workers, cluster batching, and cron-based auto-publishing scheduler

The system shall allow public readers to explore technology articles by category and search without mandatory registration. The Master Super Admin shall manage all content (manual and AI-generated), media, internal users, advertisements, AI generation schedules, and system backups through a protected authentication portal.

### 1.3 Business Objectives

The system aims to:

- Deliver a fast, distraction-free reading experience across mobile, tablet, and desktop
- Maximize organic discoverability through SEO best practices (SSR, SSG, meta tags, clean URLs)
- Provide a secure, centralized admin experience for content and system management
- Support structured tech categorization (Software, Hardware, AI, Gadgets, and extensible categories)
- Enable monetization through configurable advertisement placements
- Maintain clean, migration-ready storage architecture for future cloud object storage (AWS S3)
- Ensure operational resilience through admin-triggered database backups
- Produce maintainable documentation for clean developer handoff
- Establish a foundation for Phase 2 AI auto-posting without rework of core architecture

### 1.4 Intended Audience

This document is intended for:

- Business owners and product managers
- Frontend and backend development teams
- QA and testing teams
- DevOps and infrastructure teams
- Content administrators and bloggers
- SEO and marketing stakeholders

### 1.5 Definitions and Abbreviations

| Term | Definition |
|---|---|
| API | Application Programming Interface |
| Admin | Authorized platform administrator |
| AutoBlog | The Modern Tech Blog Platform (this project) |
| CRUD | Create, Read, Update, Delete |
| JWT | JSON Web Token |
| Master Super Admin | Highest-privilege administrator with full system control |
| OG | Open Graph (social sharing meta tags) |
| ORM | Object-Relational Mapping (e.g., TypeORM, Prisma) |
| Public Reader | Unauthenticated or authenticated visitor who reads blog content |
| RBAC | Role-Based Access Control |
| SEO | Search Engine Optimization |
| SSG | Static Site Generation |
| SSR | Server-Side Rendering |
| Super Admin Portal | Dedicated secure login area for administrative operations |
| Ad Slot | Designated UI region for displaying advertisements |
| Media Asset | Uploaded image, document, or attachment stored on the server |
| Draft | Unpublished blog post not visible to public readers |
| Published | Blog post visible to public readers |
| Backup Export | Downloadable PostgreSQL database dump or structured export |
| AI Agent | Automated content generation and publishing subsystem |
| Content Cluster | Batch of 5+ semantically related posts generated from one seed topic |
| Generation Schedule | Cron-based publishing configuration (e.g., 3 posts/day, inverted 3-day cycle) |
| Rich Text Editor | WYSIWYG editor supporting headings, images, links, highlights, attachments |
| Humanization Pass | Second LLM rewrite stage that makes AI drafts read like natural human expert writing |
| Quality Gate | Automated pre-publish checks: banned phrases, uniqueness, readability, human-likeness score |
| Author Persona | Configured fictional/expert blogger identity displayed as public post author |
| E-E-A-T | Experience, Expertise, Authoritativeness, Trustworthiness — Google quality signals |
| Publish Jitter | Random time offset applied to scheduled publishes to avoid robotic patterns |

---

## 2. Stakeholders and User Classes

### 2.1 Stakeholders

| Stakeholder | Responsibility |
|---|---|
| Public Reader | Browses, searches, and reads tech articles |
| Master Super Admin | Full platform control, users, backups, and configuration |
| Blogger / Internal User | Creates and manages blog content (when assigned by Super Admin) |
| Content Editor | Reviews and publishes articles (future role expansion) |
| Development Team | Builds and maintains the system |
| DevOps / SysAdmin | Deploys, monitors, and maintains infrastructure |
| SEO / Marketing | Defines ad placements, meta strategy, and content structure |

### 2.2 User Classes

#### Public Reader

A public reader shall be able to:

- Browse the homepage and article listings without mandatory registration
- Read full published articles
- Filter posts by category (e.g., Software, Hardware, AI, Gadgets)
- Search articles in real time via a prominent search bar
- View display advertisements in sidebar and banner slots
- Navigate using clean, SEO-friendly URLs
- Access the site on mobile, tablet, and desktop devices

A public reader shall **not** be required to:

- Create an account to read published content
- Authenticate to view public categories or search results

#### Master Super Admin

The Master Super Admin shall be able to:

- Log in via a dedicated, secure authentication portal
- Perform full CRUD on blog posts (create, read, update, delete)
- Perform full CRUD on categories
- Upload, manage, and delete media assets (images, attachments)
- Publish, unpublish, and save posts as drafts
- Add and manage bloggers or internal system users
- Manage advertisement configurations and placements
- Trigger and download complete database backups
- Access all admin-only API endpoints and portal features
- View system-relevant operational information (within Phase 1 scope)

#### Blogger / Internal User (Phase 1 – Optional Sub-Role)

When created by the Master Super Admin, an internal user shall be able to:

- Log in via the admin portal
- Create and edit blog posts assigned to their permissions
- Upload media associated with their content
- Save drafts and submit content for publication (if workflow enabled)

The Master Super Admin shall retain override authority over all content and users.

---

## 3. System Overview

### 3.1 High-Level Components

The system shall include the following components:

#### Public Reader Website (Next.js)

A responsive, SEO-optimized web application providing:

- Article listing and detail pages
- Category navigation
- Real-time search
- Advertisement display slots
- Dynamic meta tags and Open Graph tags
- SSR/SSG rendering for performance and discoverability

#### Admin Portal (Next.js or integrated admin UI)

A secure management interface providing:

- Super Admin login
- Blog post editor and management
- Category management
- Media library
- User management
- Advertisement management
- Database backup controls

#### Backend API (NestJS)

A centralized REST API providing:

- Authentication and authorization (JWT + Passport)
- Blog post, category, and media endpoints
- Search and filtering services
- Advertisement configuration endpoints
- Admin backup trigger endpoints
- Input validation, guards, and rate limiting

#### PostgreSQL Database

Relational storage for:

- Users and admin accounts
- Blog posts and metadata
- Categories
- Media asset records
- Advertisement configurations
- System metadata and audit records (where applicable)

#### Media Storage Service (Phase 1 – Local)

Internal server filesystem storage for:

- Uploaded images
- Documents and attachment feeds
- Organized directory structure abstracted for future AWS S3 migration

#### Database Backup Utility

An administrative function allowing the Super Admin to:

- Trigger a PostgreSQL backup/export
- Download the resulting backup file securely

#### Documentation (`docs/` Directory)

Project documentation including:

- Setup and environment configuration guides
- API endpoint reference
- Architecture overview and diagrams
- Deployment instructions
- Developer handoff notes

### 3.2 External Dependencies (Phase 1)

Phase 1 shall minimize external service dependencies. Optional or future integrations include:

- AWS S3 (Phase 2+ for object storage migration)
- LLM providers (Phase 2 – AI auto-posting)
- RSS feed sources (Phase 2 – content ingestion)
- CDN for static asset delivery (recommended for production)
- Error monitoring service (recommended for production)

### 3.3 Operating Environment

The platform shall support:

- Modern desktop browsers (Chrome, Edge, Firefox, Safari)
- Modern mobile browsers
- Node.js runtime for NestJS backend
- Node.js runtime for Next.js frontend
- PostgreSQL 14+ (or compatible supported version)
- Linux or Windows server environments for development and deployment
- Docker-based deployment (recommended)

---

## 4. Assumptions and Constraints

### 4.1 Assumptions

- Public readers have internet access and a modern web browser
- The Master Super Admin account is provisioned during initial system setup
- Blog content is primarily English-language tech articles in Phase 1
- Internal server storage is sufficient for Phase 1 media volume
- PostgreSQL is available and properly configured before deployment
- Developers have access to environment variable configuration for secrets
- Phase 2 AI features will build on Phase 1 APIs and data models without breaking changes

### 4.2 Constraints

- **Phase 1 scope:** AI-driven auto-posting is explicitly deferred to Phase 2
- **Storage:** Media shall be stored on internal server storage in Phase 1; S3 integration is future work
- **Authentication:** Public readers do not require accounts in Phase 1
- **Security:** Passwords shall be hashed; JWT secrets shall not be exposed to clients
- **Database access:** All queries shall use parameterized ORM/query layers (TypeORM or Prisma) to mitigate SQL injection
- **Documentation:** A dedicated `docs/` folder is mandatory in the repository
- **Monorepo structure:** Frontend (`apps/web` or equivalent) and backend (`apps/api` or equivalent) shall be organized for clean separation

### 4.3 Content Constraints

- Only published posts shall appear on the public website
- Deleted posts shall not be recoverable by public readers
- Advertisements shall be configurable and removable by the Super Admin
- Uploaded media shall be validated for type and size before storage

---

## 5. Business Rules

### BR-001 Publication Visibility

A blog post shall only be visible to public readers when its status is **Published**.

Draft and archived posts shall not appear in public listings, search results, or direct public URLs.

### BR-002 Category Assignment

Every published blog post shall belong to at least one category.

Categories may be hierarchical or flat as defined during implementation; Phase 1 requires at minimum a flat category model with extensibility.

### BR-003 Unique Slugs

Each blog post shall have a unique, URL-safe slug for SEO-friendly routing.

Slug collisions shall be prevented or resolved at creation/update time.

### BR-004 Super Admin Authority

The Master Super Admin shall have unrestricted access to all Phase 1 administrative functions.

Internal users shall have permissions scoped by the Super Admin.

### BR-005 Media Referencing

Media assets uploaded through the admin portal shall be referenced by database records containing metadata (filename, path, MIME type, size, upload date, uploader).

Deleting media that is referenced by published posts shall require confirmation or be blocked according to configured rules.

### BR-006 Advertisement Placement

Advertisements shall be assignable to predefined slots:

- Sidebar block(s)
- Banner slot(s)

Inactive advertisements shall not render on the public site.

### BR-007 Backup Authorization

Only authenticated Super Admin users shall be permitted to trigger and download database backups.

### BR-008 Search Scope

Public search shall query published posts only.

Search shall match against at minimum: title, excerpt/summary, and body content.

### BR-009 Rate Limiting

Authentication endpoints and backup endpoints shall be rate-limited to reduce abuse.

### BR-010 Audit of Critical Actions

Critical admin actions (login failures, backup triggers, user creation/deletion) shall be logged.

---

## 6. Functional Requirements

## 6.1 Public Website – Reading Experience

### FR-PUB-001

The system shall display a responsive homepage featuring recent and/or featured published articles.

### FR-PUB-002

The system shall provide an article detail page with clean typography, optimal whitespace, and distraction-free reading layout.

### FR-PUB-003

The system shall support responsive layouts for mobile, tablet, and desktop viewports.

### FR-PUB-004

The system shall render published articles without requiring reader registration or login.

### FR-PUB-005

The system shall display article metadata including title, publication date, category, and author (where applicable).

### FR-PUB-006

The system shall support featured images on articles when configured.

### FR-PUB-007

The system shall paginate or lazy-load article listings for performance.

---

## 6.2 Public Website – SEO Optimization

### FR-SEO-001

The system shall generate dynamic page titles and meta descriptions per article and category page.

### FR-SEO-002

The system shall include Open Graph (OG) tags for social sharing on article pages.

### FR-SEO-003

The system shall use clean, human-readable URL structures (e.g., `/blog/{slug}`, `/category/{slug}`).

### FR-SEO-004

The system shall leverage Next.js SSR and/or SSG for public pages to optimize performance and crawlability.

### FR-SEO-005

The system shall generate a sitemap for published content (XML sitemap).

### FR-SEO-006

The system shall support canonical URLs for articles.

### FR-SEO-007

The system shall set appropriate robots meta directives for draft and admin routes (noindex).

---

## 6.3 Public Website – Categories and Navigation

### FR-CAT-001

The system shall display a hierarchical or structured navigation layout featuring tech categories.

### FR-CAT-002

Phase 1 shall support at minimum these example categories: Software, Hardware, AI, Gadgets.

### FR-CAT-003

The system shall allow readers to filter posts by category.

### FR-CAT-004

Each category shall have a dedicated listing page showing published posts in that category.

### FR-CAT-005

Categories shall have name, slug, and optional description fields.

### FR-CAT-006

Empty categories shall display an appropriate empty state message.

---

## 6.4 Public Website – Search

### FR-SRH-001

The system shall provide a prominent real-time search bar accessible from the public layout.

### FR-SRH-002

Search shall return published posts matching the query in title, excerpt, or body.

### FR-SRH-003

Search results shall display title, excerpt, category, and publication date.

### FR-SRH-004

Search shall respond within acceptable latency under normal load (see NFR-PERF-002).

### FR-SRH-005

Search with no results shall display a clear empty state.

---

## 6.5 Public Website – Advertisements

### FR-ADS-001

The system shall provide dedicated layout slots for sidebar advertisement blocks.

### FR-ADS-002

The system shall provide dedicated layout slots for banner advertisements.

### FR-ADS-003

The system shall render active advertisements assigned to each slot on public pages.

### FR-ADS-004

The system shall not render inactive or expired advertisements.

### FR-ADS-005

Advertisements shall support at minimum: name, slot assignment, content/HTML or image reference, active status, and optional scheduling fields.

### FR-ADS-006

Advertisement rendering shall not break page layout on mobile devices.

---

## 6.6 Authentication and Authorization

### FR-AUTH-001

The system shall provide a dedicated Super Admin login portal separate from public reader pages.

### FR-AUTH-002

The system shall authenticate admin users using email/username and password.

### FR-AUTH-003

Passwords shall be stored using secure hashing (e.g., bcrypt).

### FR-AUTH-004

Upon successful login, the system shall issue a JWT for session management.

### FR-AUTH-005

The system shall protect admin routes and API endpoints using NestJS guards and JWT strategies (Passport).

### FR-AUTH-006

The system shall allow admin users to log out and invalidate client-side tokens.

### FR-AUTH-007

The system shall reject unauthorized access to admin endpoints with appropriate HTTP status codes.

### FR-AUTH-008

The system shall implement role distinction between Master Super Admin and internal users (where internal users are enabled).

### FR-AUTH-009

Failed login attempts shall be logged.

---

## 6.7 Manual Blog Management Module (Admin)

> **System:** Manual Blog Management — Phase 1

### FR-POST-001

The Super Admin shall be able to create blog posts with: title, slug, excerpt, body content, featured image, category assignment, author, and status.

### FR-POST-002

The Super Admin shall be able to edit existing blog posts.

### FR-POST-003

The Super Admin shall be able to delete blog posts with confirmation.

### FR-POST-004

The system shall support post statuses including at minimum: Draft, Published, and optionally Archived.

### FR-POST-005

The Super Admin shall be able to publish and unpublish posts.

### FR-POST-006

The system shall auto-generate slug from title when not manually provided.

### FR-POST-007

The system shall validate required fields before saving or publishing.

### FR-POST-008

The system shall record created and updated timestamps for posts.

### FR-POST-009

The system shall provide a rich text editor (WYSIWYG) in the admin portal supporting at minimum: headings (H1, H2, H3), embedded images, hyperlinks, text highlighting, and attachment feeds.

### FR-POST-010

The system shall prevent duplicate slugs across posts.

### FR-POST-011

The Super Admin shall be able to set custom URL slugs manually for SEO-optimized routing (e.g., `/blog/custom-seo-slug`).

### FR-POST-012

The system shall provide a status toggle between **Draft** and **Published** in the post editor.

### FR-POST-013

The rich text editor shall support inline image insertion from the media library.

### FR-POST-014

The rich text editor shall support attachment embedding (PDF and document feeds linked from media library).

### FR-POST-015

Manual posts shall be distinguishable from AI-generated posts via a `source` field (`MANUAL` | `AI_GENERATED`).

---

## 6.8 Category Management (Admin)

### FR-CATADM-001

The Super Admin shall be able to create, read, update, and delete categories.

### FR-CATADM-002

The system shall prevent deletion of categories that contain published posts unless reassignment or force-delete rules are applied.

### FR-CATADM-003

The Super Admin shall be able to set category name, slug, and description.

### FR-CATADM-004

The system shall validate unique category slugs.

---

## 6.9 Media and Attachment Management

### FR-MED-001

The Super Admin shall be able to upload images through the admin portal.

### FR-MED-002

The Super Admin shall be able to upload documents and attachment files as supported by configured MIME types.

### FR-MED-003

Uploaded files shall be stored on internal server storage in a structured directory layout.

### FR-MED-004

The storage layer shall be abstracted to allow future migration to AWS S3 without rewriting business logic.

### FR-MED-005

The system shall validate uploaded file types and maximum file sizes.

### FR-MED-006

The system shall maintain a media library listing with metadata (filename, URL/path, type, size, upload date).

### FR-MED-007

The Super Admin shall be able to delete unused media assets.

### FR-MED-008

The system shall serve uploaded media via stable URLs accessible to the public site for embedded content.

### FR-MED-009

The system shall sanitize or restrict executable file uploads.

---

## 6.10 User Management (Admin)

### FR-USER-001

The Master Super Admin shall be able to create internal system users and bloggers.

### FR-USER-002

The Master Super Admin shall be able to update user profiles and roles.

### FR-USER-003

The Master Super Admin shall be able to deactivate or delete user accounts.

### FR-USER-004

The system shall prevent deletion of the last remaining Super Admin account.

### FR-USER-005

User records shall include at minimum: name, email, role, status, and password (hashed).

---

## 6.11 Advertisement Management (Admin)

### FR-ADSADM-001

The Super Admin shall be able to create, update, and delete advertisement records.

### FR-ADSADM-002

The Super Admin shall be able to assign advertisements to sidebar or banner slots.

### FR-ADSADM-003

The Super Admin shall be able to activate or deactivate advertisements.

### FR-ADSADM-004

The system shall support optional start and end dates for advertisement scheduling.

---

## 6.12 Database Backup Utility (Admin)

### FR-BKP-001

The Super Admin shall be able to trigger a complete PostgreSQL database backup from the admin portal or API.

### FR-BKP-002

The system shall allow the Super Admin to download the generated backup file securely.

### FR-BKP-003

Backup operations shall require Super Admin authentication.

### FR-BKP-004

The system shall log backup initiation, completion, and failure events.

### FR-BKP-005

Backup downloads shall use secure, time-limited or authenticated download mechanisms.

### FR-BKP-006

The system shall handle backup failures gracefully with actionable admin-facing error messages.

---

## 6.13 API – General Requirements

### FR-API-001

The backend shall expose RESTful JSON API endpoints for all Phase 1 features.

### FR-API-002

Public endpoints shall not require authentication for read-only published content.

### FR-API-003

Admin endpoints shall require valid JWT authentication.

### FR-API-004

The API shall return consistent error response structures with appropriate HTTP status codes.

### FR-API-005

The API shall validate all incoming request payloads.

### FR-API-006

The API shall support pagination, filtering, and sorting for list endpoints where applicable.

### FR-API-007

The API shall be versioned (e.g., `/api/v1/...`).

---

## 6.14 Documentation Requirements

### FR-DOC-001

The repository shall include a dedicated `docs/` directory.

### FR-DOC-002

Documentation shall include a setup guide covering local development environment configuration.

### FR-DOC-003

Documentation shall include environment variable reference for frontend, backend, and database.

### FR-DOC-004

Documentation shall include API endpoint reference with request/response examples.

### FR-DOC-005

Documentation shall include architecture overview with component diagrams.

### FR-DOC-006

Documentation shall include deployment instructions.

### FR-DOC-007

Documentation shall be maintained in Markdown format for developer handoff.

---

## 6.15 AI Agent & Automated Auto-Posting Module (Phase 2)

> **System:** AI Agent & Automated Auto-Posting — Phase 2

### FR-AI-001

The system shall allow Super Admin to input core seed topics for automated content generation.

### FR-AI-002

The system shall allow Super Admin to configure generation parameters including: target audience, micro-niche angles, monetization hooks, content structure blueprint (Intro, H2 steps, conclusion), and tone/style.

### FR-AI-003

The system shall support batch cluster generation — instructing the AI Agent to spawn 5 or more semantically similar or sequential cluster posts from a single seed topic.

### FR-AI-004

The system shall store prompt templates with versioning (name, topic, parameters, version, status, created by, approved by).

### FR-AI-005

All LLM API calls shall execute in background queue workers (BullMQ + Redis) — never inside HTTP request handlers.

### FR-AI-006

The system shall integrate with OpenAI API or Google Gemini API via a provider abstraction layer.

### FR-AI-007

The system shall validate AI-generated output (non-empty, valid structure, minimum word count) before saving or publishing.

### FR-AI-008

The system shall retry failed AI generation jobs with exponential backoff according to configured retry rules.

### FR-AI-009

The system shall record generation metadata: AI provider, model, prompt version, input/output token usage, generation status, and timestamp.

### FR-AI-010

The system shall support an admin review queue where generated posts await approval before publishing (configurable — auto-publish mode optional).

### FR-AI-011

The system shall provide a configurable automated cron publishing scheduler allowing Super Admin to set:

- Posts per day (e.g., 3 posts daily)
- Interval cycle pattern (e.g., inverted 3-day frequency)
- Active time windows and timezone
- Target categories for auto-published posts

### FR-AI-012

The scheduler shall queue generation jobs via BullMQ and publish approved/generated content to `blog_posts` with status **Published** at scheduled times.

### FR-AI-013

Generated content shall be stored as HTML/Markdown compatible with the public rendering pipeline and include SEO fields (meta title, meta description, slug).

### FR-AI-014

The system shall auto-generate SEO-optimized slugs from AI-generated titles unless overridden by admin.

### FR-AI-015

Super Admin shall be able to pause, resume, and delete active generation schedules.

### FR-AI-016

The system shall display generation job status in the admin portal: pending, processing, completed, failed, published.

### FR-AI-017

The system shall optionally ingest RSS feed sources as supplementary topic inspiration (see RSS Ingestion module).

### FR-AI-018

Auto-published posts shall appear on the public site, in search results, and in the sitemap identically to manual posts.

### FR-AI-019

The system shall execute a **multi-pass generation pipeline**: (1) draft generation, (2) humanization rewrite pass, (3) automated quality gate, (4) SEO enrichment — before any auto-publish action.

### FR-AI-020

The humanization pass shall produce natural, human-expert writing by varying sentence length, removing AI cliché phrases, adding specific examples, and supporting conversational expert voice (including first-person where configured).

### FR-AI-021

The quality gate shall block publication of content that fails minimum word count, banned-phrase scan, repetition/uniqueness checks, readability band, or configurable human-likeness score threshold (default ≥ 95%).

### FR-AI-022

The internal `source = AI_GENERATED` field and all AI generation metadata shall **never** be exposed in public HTML, meta tags, JSON-LD structured data, RSS feeds, sitemap entries, or public API responses.

### FR-AI-023

Public AI-generated posts shall use the **same rendering template, URL structure, OG tags, and JSON-LD Article schema** as manual posts — with no `data-ai-generated` attributes, generator meta tags, or AI disclosure markers in public output.

### FR-AI-024

Each AI-generated post shall be assigned a configured **author persona** (display name, bio, avatar) appearing identical to a human blogger byline on the public site.

### FR-AI-025

The system shall maintain a configurable **banned phrase blocklist** of common AI clichés; content containing blocklist matches shall be rewritten or rejected.

### FR-AI-026

Cluster posts shall enforce uniqueness: distinct title angles, no duplicate H2 headings across siblings, and maximum 20% n-gram content similarity between cluster posts.

### FR-AI-027

Scheduled publishing shall apply **time jitter** (random offset within configured minutes) and minimum gap between consecutive publishes to avoid robotic crawl patterns.

### FR-AI-028

The system shall support E-E-A-T alignment: author bio pages, expertise categories, internal linking between related posts, and factually specific content (product names, versions, real-world examples) — not generic filler.

### FR-AI-029

Optional external AI-detection API integration shall be supported; content exceeding configurable AI probability threshold shall be re-humanized or routed to review queue before publish.

---

## 7. External Interface Requirements

## 7.1 User Interface Requirements

### Public Website

The public interface shall:

- Use clean, readable typography optimized for long-form tech articles
- Provide consistent header navigation with categories and search
- Display sidebar ad slots without obstructing reading content
- Support mobile-first responsive design
- Provide accessible navigation and form controls
- Show loading states for search and paginated content

### Admin Portal

The admin interface shall:

- Require authentication before displaying management features
- Provide searchable, filterable tables for posts, categories, media, and users
- Include a post editor with preview capability
- Provide clear success and error feedback for all operations
- Support desktop and tablet layouts
- Protect against accidental destructive actions with confirmation dialogs

## 7.2 API Requirements

The API shall:

- Communicate over HTTPS in production
- Use JSON for request and response bodies
- Use consistent HTTP status codes (200, 201, 400, 401, 403, 404, 429, 500)
- Authenticate admin requests via JWT Bearer tokens
- Validate and sanitize all inputs
- Implement CORS configuration appropriate for frontend origin(s)
- Implement rate limiting on sensitive endpoints
- Log request errors without exposing internal stack traces to clients

## 7.3 Storage Interface (Phase 1 – Local)

The storage interface shall:

- Accept multipart file uploads from admin endpoints
- Persist files to a configurable base directory on the server
- Return public or signed URLs for stored assets
- Abstract storage operations behind a service interface for S3 migration
- Enforce file type and size policies

## 7.4 Database Interface

The database interface shall:

- Use PostgreSQL as the sole relational datastore in Phase 1
- Use an ORM (TypeORM or Prisma) for schema management and queries
- Support migrations for schema evolution
- Use connection pooling in production

---

## 8. Data Requirements

## 8.1 Main Data Entities

The system shall include the following primary entities:

| Entity | Description |
|---|---|
| User | Admin and internal user accounts |
| Role | User role (Super Admin, Blogger, etc.) |
| BlogPost | Article content and metadata |
| Category | Content categorization |
| PostCategory | Many-to-many relationship (if multiple categories per post) |
| MediaAsset | Uploaded file metadata and storage path |
| Advertisement | Ad content and slot configuration |
| AdSlot | Predefined placement identifiers (sidebar, banner) |
| BackupLog | Record of backup operations |
| AuditLog | Critical admin action logs (Phase 1 – minimal scope) |

## 8.2 BlogPost Data Fields

A blog post shall include at minimum:

- `id` (UUID or integer primary key)
- `title`
- `slug` (unique)
- `excerpt`
- `content` (HTML or Markdown)
- `featuredImageId` (optional FK to MediaAsset)
- `status` (draft | published | archived)
- `authorId` (FK to User)
- `publishedAt` (nullable)
- `createdAt`
- `updatedAt`
- SEO fields: `metaTitle`, `metaDescription` (optional overrides)

## 8.3 Category Data Fields

A category shall include at minimum:

- `id`
- `name`
- `slug` (unique)
- `description` (optional)
- `createdAt`
- `updatedAt`

## 8.4 MediaAsset Data Fields

A media asset shall include at minimum:

- `id`
- `originalFilename`
- `storedFilename` or `storageKey`
- `mimeType`
- `sizeBytes`
- `url` or `path`
- `uploadedById` (FK to User)
- `createdAt`

## 8.5 Data Validation

The system shall validate:

- Email formats for admin users
- Password strength minimums (configurable)
- Unique slugs for posts and categories
- Required fields on publish actions
- File types and sizes on upload
- Enum values for post status and user role

## 8.6 Data Privacy

The system shall:

- Not collect unnecessary personal data from public readers in Phase 1
- Hash all stored passwords
- Restrict admin PII access to authorized roles
- Avoid exposing internal database IDs in public APIs where unnecessary

---

## 9. Non-Functional Requirements

## 9.1 Performance

### NFR-PERF-001

Public article pages should achieve First Contentful Paint within 2 seconds under normal network conditions on broadband.

### NFR-PERF-002

Public search and listing API requests should complete within 1 second under normal load, excluding network latency.

### NFR-PERF-003

The system shall use Next.js caching strategies (SSG, ISR, or SSR with cache headers) for public pages.

### NFR-PERF-004

Database queries for listings and search shall be indexed appropriately.

### NFR-PERF-005

Media assets shall be served with cache-friendly headers.

## 9.2 Availability

### NFR-AVL-001

The platform should target at least 99.5% monthly availability in production, excluding scheduled maintenance.

### NFR-AVL-002

The system shall provide health-check endpoints for backend and database connectivity.

### NFR-AVL-003

Failure of non-critical subsystems (e.g., single ad slot) shall not prevent article reading.

## 9.3 Security

### NFR-SEC-001

All production network communication shall use HTTPS.

### NFR-SEC-002

Passwords shall be stored using bcrypt or equivalent secure hashing.

### NFR-SEC-003

JWT secrets shall be stored in environment variables, not in source code.

### NFR-SEC-004

The system shall implement CORS restricted to known frontend origin(s).

### NFR-SEC-005

The system shall implement rate limiting on login and backup endpoints.

### NFR-SEC-006

The system shall protect against XSS through output encoding and Content Security Policy (recommended).

### NFR-SEC-007

The system shall protect against SQL injection via parameterized ORM queries.

### NFR-SEC-008

Uploaded files shall be validated and stored outside executable web paths where applicable.

### NFR-SEC-009

Admin routes shall not be indexed by search engines.

### NFR-SEC-010

Sensitive error details shall not be exposed to public clients.

## 9.4 Usability

### NFR-USA-001

The reading experience shall maintain comfortable line length and font size across devices.

### NFR-USA-002

Navigation shall require no more than 3 clicks to reach any published article from the homepage.

### NFR-USA-003

Form validation messages shall clearly indicate how to correct invalid input.

### NFR-USA-004

The admin portal shall provide confirmation before destructive actions.

## 9.5 Maintainability

### NFR-MNT-001

The system shall use modular architecture separating frontend, backend, and shared types/utilities.

### NFR-MNT-002

Business logic shall reside in NestJS services, not in controllers or UI components.

### NFR-MNT-003

Storage operations shall use an adapter/interface pattern for S3 migration readiness.

### NFR-MNT-004

The codebase shall include automated tests for critical paths (auth, post CRUD, publish flow).

### NFR-MNT-005

Database schema changes shall be managed through migrations.

## 9.6 Scalability

### NFR-SCL-001

The backend shall support horizontal scaling behind a load balancer (stateless JWT auth).

### NFR-SCL-002

Media storage abstraction shall support migration to AWS S3 without API contract changes.

### NFR-SCL-003

PostgreSQL shall support read replicas in future deployments without schema redesign.

## 9.7 Compatibility

### NFR-COM-001

The public website shall support current major versions of Chrome, Edge, Firefox, and Safari.

### NFR-COM-002

The admin portal shall support desktop and tablet browsers.

---

## 10. System Workflows

## 10.1 Public Reader – Browse and Read Workflow

1. Reader opens the AutoBlog homepage.
2. System displays featured and/or recent published articles.
3. Reader selects a category from navigation.
4. System displays filtered published posts for that category.
5. Reader selects an article.
6. System renders the full article with SEO meta tags and optional sidebar/banner ads.
7. Reader reads the article without authentication.

## 10.2 Public Reader – Search Workflow

1. Reader enters a search query in the search bar.
2. System queries published posts matching the query.
3. System displays real-time or submitted search results with title, excerpt, and metadata.
4. Reader selects a result and navigates to the article detail page.

## 10.3 Super Admin – Login and Create Post Workflow

1. Super Admin navigates to the admin login portal.
2. Super Admin enters credentials.
3. System validates credentials and returns JWT.
4. Super Admin opens the post creation form.
5. Super Admin enters title, content, category, and optional featured image.
6. Super Admin saves as Draft or publishes directly.
7. System validates input, persists to PostgreSQL, and returns confirmation.
8. If published, the post becomes visible on the public site and in search.

## 10.4 Super Admin – Media Upload Workflow

1. Super Admin opens the media library.
2. Super Admin selects a file to upload.
3. System validates file type and size.
4. System stores the file in internal server storage.
5. System creates a MediaAsset database record.
6. Super Admin inserts the media into a blog post via the editor.

## 10.5 Super Admin – Database Backup Workflow

1. Super Admin navigates to backup controls in the admin portal.
2. Super Admin initiates a backup request.
3. System verifies Super Admin authorization.
4. System executes PostgreSQL export/dump.
5. System logs the backup operation.
6. Super Admin downloads the backup file securely.
7. System confirms completion or reports failure.

## 10.6 Super Admin – User Management Workflow

1. Super Admin navigates to user management.
2. Super Admin creates a new internal user or blogger with role assignment.
3. System validates email uniqueness and password policy.
4. System persists the user with hashed password.
5. New user can log in and perform role-permitted actions.

---

## 11. Error Handling

The system shall provide clear, user-appropriate error messages for:

| Scenario | Public Message | Admin Message |
|---|---|---|
| Article not found | "Article not found" | Detailed not-found response |
| Category not found | "Category not found" | Detailed not-found response |
| Invalid login credentials | "Invalid email or password" | Same |
| Unauthorized admin access | Redirect to login | 401/403 with reason |
| Validation failure | N/A | Field-level error details |
| Upload failure (type/size) | N/A | Specific validation message |
| Backup failure | N/A | Actionable error with retry guidance |
| Search timeout | "Search unavailable, please try again" | Logged internally |
| Server error | Generic error page | Logged with correlation ID |

Technical stack traces and internal error details shall not be exposed to public readers.

---

## 12. Logging and Monitoring

The system shall log and/or monitor:

- Application errors and unhandled exceptions
- API request failures (4xx/5xx)
- Authentication failures and successful admin logins
- Media upload events
- Backup initiation, completion, and failures
- Database connection errors
- Rate limit violations

Recommended for production (not mandatory Phase 1):

- Centralized log aggregation
- Uptime monitoring
- Performance metrics (response times, error rates)

---

## 13. Backup and Disaster Recovery

### DR-001

The PostgreSQL database shall support on-demand backup via the admin backup utility.

### DR-002

Scheduled automated backups are recommended for production but optional in Phase 1 local development.

### DR-003

Backup restoration procedures shall be documented in `docs/deployment.md` or equivalent.

### DR-004

Media files on internal storage shall be included in deployment backup strategy documentation.

### DR-005

Recovery Point Objective (RPO) and Recovery Time Objective (RTO) targets shall be defined before production launch.

---

## 14. Suggested Technical Architecture

The following architecture is specified for Phase 1 implementation.

### 14.1 Repository Structure

```
autoblog/
├── apps/
│   ├── web/                  # Next.js public site + admin portal
│   └── api/                  # NestJS backend API
├── packages/
│   └── shared/               # Shared types, constants, utilities (optional)
├── docs/
│   ├── SRS.md                # This document
│   ├── setup.md              # Local development setup
│   ├── environment.md        # Environment variables reference
│   ├── api.md                # API endpoint documentation
│   ├── architecture.md       # Architecture diagrams and decisions
│   └── deployment.md         # Deployment and backup procedures
├── storage/                  # Local media uploads (Phase 1, gitignored)
├── docker-compose.yml        # PostgreSQL + optional services
├── .env.example
└── README.md
```

### 14.2 Frontend (Next.js)

| Concern | Technology |
|---|---|
| Framework | Next.js (App Router recommended) |
| Language | TypeScript |
| Styling | Tailwind CSS (recommended) |
| Rendering | SSR for dynamic pages, SSG/ISR for stable content |
| SEO | `metadata` API, dynamic OG tags, sitemap generation |
| Admin UI | Protected routes under `/admin/*` |
| HTTP Client | fetch or axios with JWT interceptor for admin |

### 14.3 Backend (NestJS)

| Concern | Technology |
|---|---|
| Framework | NestJS |
| Language | TypeScript |
| Auth | Passport.js + JWT strategy |
| Validation | class-validator / class-transformer |
| ORM | TypeORM or Prisma |
| File Upload | Multer with storage service abstraction |
| Security | Helmet, CORS, rate limiting (e.g., @nestjs/throttler) |
| API Style | REST, versioned (`/api/v1`) |

### 14.4 Database (PostgreSQL)

| Concern | Approach |
|---|---|
| Database | PostgreSQL 14+ |
| Migrations | TypeORM migrations or Prisma migrate |
| Indexing | Indexes on `slug`, `status`, `publishedAt`, full-text search columns |
| Backup | `pg_dump` via admin utility |

### 14.5 Storage (Phase 1 – Local)

| Concern | Approach |
|---|---|
| Phase 1 | Local filesystem under configurable `STORAGE_PATH` |
| Abstraction | `StorageService` interface with `LocalStorageAdapter` |
| Phase 2 Ready | `S3StorageAdapter` stub or documented migration path |
| Serving | Static file route or Next.js public proxy |

### 14.6 Architecture Diagram

```mermaid
flowchart TB
    subgraph Client
        PR[Public Reader Browser]
        AD[Admin Browser]
    end

    subgraph Frontend["Next.js (apps/web)"]
        PS[Public Pages SSR/SSG]
        AP[Admin Portal]
    end

    subgraph Backend["NestJS (apps/api)"]
        AUTH[Auth Module JWT+Passport]
        BLOG[Blog Module]
        CAT[Category Module]
        MED[Media Module]
        ADS[Advertisement Module]
        USR[User Module]
        BKP[Backup Module]
        STR[Storage Service Interface]
    end

    subgraph Data
        PG[(PostgreSQL)]
        LS[Local File Storage]
    end

    PR --> PS
    AD --> AP
    PS --> BLOG
    PS --> CAT
    PS --> ADS
    AP --> AUTH
    AP --> BLOG
    AP --> CAT
    AP --> MED
    AP --> ADS
    AP --> USR
    AP --> BKP
    BLOG --> PG
    CAT --> PG
    MED --> STR
    ADS --> PG
    USR --> PG
    BKP --> PG
    AUTH --> PG
    STR --> LS
```

### 14.7 Deployment (Recommended)

- Docker Compose for local development (PostgreSQL, optional Redis)
- Docker containers for production frontend and backend
- Reverse proxy (Nginx or Caddy) with TLS termination
- Environment-based configuration (`.env` files, secrets manager in production)
- CI/CD pipeline for lint, test, build, and deploy

---

## 15. API Endpoint Overview (Phase 1)

Detailed request/response schemas shall be documented in `docs/api.md`. Phase 1 endpoints include:

### Public (No Auth)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/posts` | List published posts (paginated, filterable) |
| GET | `/api/v1/posts/:slug` | Get published post by slug |
| GET | `/api/v1/categories` | List categories |
| GET | `/api/v1/categories/:slug/posts` | List posts in category |
| GET | `/api/v1/search?q=` | Search published posts |
| GET | `/api/v1/ads/:slot` | Get active ad for slot |
| GET | `/api/v1/health` | Health check |

### Admin (JWT Required)

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/auth/login` | Admin login |
| POST | `/api/v1/auth/logout` | Admin logout |
| GET | `/api/v1/admin/posts` | List all posts (all statuses) |
| POST | `/api/v1/admin/posts` | Create post |
| PUT | `/api/v1/admin/posts/:id` | Update post |
| DELETE | `/api/v1/admin/posts/:id` | Delete post |
| CRUD | `/api/v1/admin/categories` | Category management |
| CRUD | `/api/v1/admin/media` | Media upload and management |
| CRUD | `/api/v1/admin/ads` | Advertisement management |
| CRUD | `/api/v1/admin/users` | User management |
| POST | `/api/v1/admin/backup` | Trigger database backup |
| GET | `/api/v1/admin/backup/:id/download` | Download backup file |

---

## 16. Acceptance Criteria

Phase 1 shall be accepted when:

1. Public readers can browse and read published articles without registration.
2. Public readers can filter articles by category.
3. Public readers can search articles in real time.
4. Article pages render with correct SEO meta tags and OG tags.
5. Sidebar and banner advertisement slots display configured active ads.
6. Super Admin can log in via the secure admin portal.
7. Super Admin can perform full CRUD on blog posts, categories, and media.
8. Super Admin can publish and unpublish posts.
9. Super Admin can create and manage internal users/bloggers.
10. Super Admin can trigger and download a PostgreSQL database backup.
11. Media uploads are stored locally and served correctly in articles.
12. Admin endpoints reject unauthenticated and unauthorized requests.
13. Passwords are stored hashed; JWT authentication works correctly.
14. The `docs/` folder contains setup, API, architecture, and environment documentation.
15. Core workflows pass functional testing.
16. Security testing confirms protection against common vulnerabilities (XSS, SQL injection, unauthorized access).
17. The platform is responsive on mobile, tablet, and desktop.
18. Storage layer is abstracted for future S3 migration.

---

## 17. Phase 2 — AI Agent Module (Detailed)

Phase 2 implements the **AI Agent & Automated Auto-Posting Module** as the second half of the Dual System Architecture.

### AI Agent Capabilities

| Capability | Description |
|---|---|
| Topic Ingestion | Admin inputs seed topics and niche parameters |
| Parameter Configuration | Target audience, micro-niche angles, monetization hooks, structural blueprints |
| Cluster Generation | Batch of 5+ related posts from one seed topic |
| LLM Integration | OpenAI or Gemini via abstraction layer |
| Review Queue | Optional admin approval before publish |
| Cron Scheduler | Configurable posts/day and interval cycles (e.g., 3/day, inverted 3-day) |
| Auto-Publishing | Generated content → PostgreSQL `blog_posts` → live public site |
| Generation Logs | Model, tokens, prompt version, status per job |

### Infrastructure (Phase 2)

- Redis + BullMQ job queue
- NestJS cron scheduler + worker processes
- AI provider abstraction (OpenAI / Gemini)
- Optional RSS feed ingestion worker

See [docs/modules/ai-agent.md](./modules/ai-agent.md) and [docs/workflows/ai-auto-posting.md](./workflows/ai-auto-posting.md).

### Additional Future Enhancements

- AWS S3 media storage migration
- CDN integration for global asset delivery
- Reader accounts, comments, and bookmarks
- Newsletter subscription and email notifications
- Multi-author editorial workflow with approvals
- Advanced analytics dashboard (page views, popular posts)
- Full-text search via Elasticsearch or PostgreSQL FTS
- Content versioning and revision history
- Social media auto-sharing on publish
- RSS feed output for subscribers
- Dark mode and reading preferences
- Internationalization (i18n)

---

## 18. Requirement Traceability

Each requirement shall be mapped to design components, development tasks, test cases, and release version.

| Requirement ID | Description | Module | Priority | Test Case | Status |
|---|---|---|---|---|---|
| FR-PUB-001 | Homepage article listing | Public Web | High | TC-PUB-001 | Pending |
| FR-SEO-001 | Dynamic meta tags | Public Web | High | TC-SEO-001 | Pending |
| FR-SRH-001 | Real-time search bar | Public Web | High | TC-SRH-001 | Pending |
| FR-AUTH-001 | Super Admin login portal | Auth | High | TC-AUTH-001 | Pending |
| FR-POST-001 | Blog post CRUD | Blog Admin | High | TC-POST-001 | Pending |
| FR-MED-001 | Media upload | Media | High | TC-MED-001 | Pending |
| FR-BKP-001 | Database backup | Backup | High | TC-BKP-001 | Pending |
| FR-ADS-001 | Sidebar ad slots | Ads | Medium | TC-ADS-001 | Pending |
| FR-DOC-001 | docs/ directory | Documentation | High | TC-DOC-001 | Pending |
| FR-POST-011 | Custom SEO slugs | Manual Blog | High | TC-POST-011 | Pending |
| FR-POST-009 | Rich text editor | Manual Blog | High | TC-POST-009 | Pending |
| FR-AI-001 | AI topic ingestion | AI Agent | High | TC-AI-001 | Pending |
| FR-AI-003 | Cluster batch generation | AI Agent | High | TC-AI-003 | Pending |
| FR-AI-011 | Cron publishing scheduler | AI Agent | High | TC-AI-011 | Pending |
| NFR-SEC-001 | HTTPS enforcement | Security | High | TC-SEC-001 | Pending |

---

## 19. Approval

| Role | Name | Signature | Date |
|---|---|---|---|
| Product Owner | | | |
| Technical Lead | | | |
| QA Lead | | | |
| Business Owner | | | |

---

## 20. Document Revision History

| Version | Date | Author | Changes |
|---|---|---|---|
| 1.0 | July 2026 | — | Initial Phase 1 SRS draft |
| 1.1 | July 2026 | — | Added Dual System Architecture: Manual Blog Module + AI Agent Module (Phase 2 detailed specs) |
| 1.2 | July 2026 | — | Added human-like content quality requirements: humanization pipeline, quality gate, public parity, E-E-A-T, no AI markers in public output |

---

## 21. Appendix – Environment Variables (Preview)

Full documentation shall live in `docs/environment.md`. Key variables include:

| Variable | Component | Description |
|---|---|---|
| `DATABASE_URL` | API | PostgreSQL connection string |
| `JWT_SECRET` | API | Secret for signing JWT tokens |
| `JWT_EXPIRES_IN` | API | Token expiration duration |
| `STORAGE_PATH` | API | Local media storage directory |
| `NEXT_PUBLIC_API_URL` | Web | Backend API base URL |
| `ADMIN_EMAIL` | API | Initial Super Admin email (seed) |
| `CORS_ORIGIN` | API | Allowed frontend origin(s) |
| `BACKUP_PATH` | API | Temporary backup file directory |
| `MAX_UPLOAD_SIZE_MB` | API | Maximum upload file size |

---

*End of Document*
