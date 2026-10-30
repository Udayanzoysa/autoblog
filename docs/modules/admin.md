# Module: Admin Portal

## Status

Dashboard, posts, categories, media, users, site settings, and the rich text
editor are implemented. Advertisements and backup pages wait on their modules.

## Purpose

Secure web interface for Super Admin and internal users to manage all platform content, AI agent configuration, and system operations.

## Dual System Admin Areas

| Area | Phase | Admin Section |
|---|---|---|
| Manual Blog Management | Phase 1 | Posts, Categories, Media |
| AI Agent & Auto-Posting | Phase 2 | AI Dashboard, Topics, Schedules, Review Queue |

## Access

- URL prefix: `/admin/*`
- Authentication required for all routes except `/admin/login`
- No SEO indexing (`noindex` robots directive)

## Admin Pages

### Phase 1 — Manual Blog & System

| Page | Path | Module | Status |
|---|---|---|---|
| Login | `/admin/login` | Authentication | Done |
| Dashboard | `/admin` | Overview stats | Done |
| Posts List | `/admin/posts` | Blog Posts (Manual) | Done |
| Post Editor | `/admin/posts/new`, `/admin/posts/[id]` | Blog Posts — **Rich Text Editor** | Done |
| Categories | `/admin/categories` | Categories | Done |
| Media Library | `/admin/media` | Media | Done |
| Advertisements | `/admin/ads` | Advertisements | Blocked on the Advertisements module |
| Users | `/admin/users` | Users | Done (Super Admin only) |
| Site Settings | `/admin/settings` | Site Settings | Done (Super Admin only) |
| Backup | `/admin/backup` | Backup | Blocked on the Backup module |

The dashboard sits at `/admin` rather than `/admin/dashboard` so the protected
route group has a landing page, and the editor uses `/admin/posts/[id]` without
an `/edit` suffix.

### Phase 2 — AI Agent

| Page | Path | Module |
|---|---|---|
| AI Dashboard | `/admin/ai` | AI Agent — job overview |
| Topic Config | `/admin/ai/topics` | AI Agent — seed topics + parameters |
| Prompt Templates | `/admin/ai/prompts` | AI Agent — versioned prompts |
| Schedules | `/admin/ai/schedules` | AI Agent — cron publishing config |
| Review Queue | `/admin/ai/review` | AI Agent — approve generated drafts |
| Generation Logs | `/admin/ai/logs` | AI Agent — token usage, status |

## Manual Post Editor (Rich Text)

The post editor at `/admin/posts/new` and `/admin/posts/[id]/edit` shall include:

| Feature | Detail | Status |
|---|---|---|
| Title | Text input; the slug field shows what the API derived | Done |
| Custom Slug | Editable URL slug field (FR-POST-011) | Done |
| Status Toggle | Publish and Unpublish buttons (FR-POST-012) | Done |
| Rich Text Body | TipTap WYSIWYG with a toolbar | Done |
| Headings | H2 and H3 buttons; H1 is reserved for the post title | Done |
| Images | Media library picker (upload or choose existing) | Done |
| Links | Hyperlink prompt, restricted to http, https, and mailto | Done |
| Highlighting | Text highlight | Done |
| Attachments | Embed PDFs from the media library | Not started |
| Category | Multi-select assignment, required before publishing | Done |
| Featured Image | Media library picker | Done |
| SEO Fields | Meta title and meta description overrides | Done |
| Preview | "View" opens the live article once published | Draft preview pending |

The editor writes the same HTML tag set that the API's sanitizer accepts, so
nothing an author creates is silently dropped on save.

## Dashboard (Phase 1 – Minimal)

Implemented:

- Total published posts, read from the admin list pagination totals
- Total draft posts
- Total categories
- Quick action: New Post

Still open: recent posts (last 5), and the Upload Media and Create Backup
quick actions, which wait on their modules.

## Dashboard (Phase 2 – Extended)

Additional widgets:

- AI jobs today: pending / completed / failed
- Next scheduled publish time
- Review queue count
- Active schedules status

## UI Patterns

| Pattern | Usage |
|---|---|
| Data tables | Posts, categories, users, ads, media, AI jobs |
| Form pages | Post editor, category, user, ad, AI topic config |
| Rich text editor | Manual post creation/editing |
| Confirmation dialogs | Delete actions, schedule deletion |
| Toast notifications | Success/error feedback |
| File upload dropzone | Media library |
| Job status badges | AI generation job monitoring |

## Auth Flow

1. Unauthenticated visit to `/admin/*` → redirect to `/admin/login`
2. Login form submits to `POST /api/v1/auth/login`
3. JWT stored client-side
4. Subsequent API calls include Bearer token
5. 401 response → redirect to login

## Role-Based UI

| Feature | SUPER_ADMIN | BLOGGER |
|---|---|---|
| Manual posts (all) | Yes | Own posts only |
| Rich text editor | Yes | Yes |
| Categories CRUD | Yes | No |
| Media upload | Yes | Yes |
| AI Agent config | Yes | No |
| AI schedules | Yes | No |
| Review queue | Yes | No |
| Users management | Yes | No |
| Backup | Yes | No |
| Ads management | Yes | No |

## Related Documents

- [authentication.md](./authentication.md)
- [blog-posts.md](./blog-posts.md)
- [ai-agent.md](./ai-agent.md)
- [../architecture/frontend-architecture.md](../architecture/frontend-architecture.md)
- [../workflows/admin-login.md](../workflows/admin-login.md)
- [../workflows/post-creation.md](../workflows/post-creation.md)

## Acceptance Criteria

- [x] Admin portal accessible at `/admin`
- [x] Rich text editor supports headings, images, links, and highlights
- [ ] Editor supports PDF/attachment embeds
- [x] Custom slug and Draft/Published toggle work in the post editor
- [x] Unauthenticated users redirected to login
- [ ] AI Agent admin pages available in Phase 2
- [x] Destructive actions require confirmation
- [x] Media library and Users admin pages
