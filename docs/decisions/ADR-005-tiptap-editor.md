# ADR-005: TipTap as Rich Text Editor

## Status

Accepted

## Date

2026-07-27

## Context

FR-POST-009 requires a rich text editor in the admin post form supporting H1/H2/H3 headings, embedded images, hyperlinks, text highlighting, and attachment feeds. FR-POST-013 and FR-POST-014 require inline media library insertion.

## Decision

Use **TipTap** (ProseMirror-based, headless) in `apps/web` for the admin post editor.

Content is stored as HTML in `blog_posts.content` and rendered directly by the public article page.

Extensions used:

- StarterKit (headings, bold, italic, lists, blockquote)
- Link
- Image
- Highlight
- Placeholder

## Alternatives Considered

- **Lexical** — Meta's editor, excellent performance, but a smaller extension ecosystem and more boilerplate for custom nodes like attachment feeds
- **Quill** — Fastest to set up, but harder to extend for media library integration and less flexible styling
- **Plain Markdown textarea** — Simplest, but fails the WYSIWYG requirement in FR-POST-009

## Consequences

### Positive

- Headless design means the toolbar matches the Tailwind admin theme exactly
- Extension model cleanly supports custom nodes for media library images and attachments
- Outputs clean semantic HTML, which keeps the public renderer and SEO simple
- Active maintenance and strong TypeScript support

### Negative

- Requires sanitizing stored HTML before public rendering to satisfy NFR-SEC-006 (XSS)
- Larger client bundle than a plain textarea, though it is admin-only and not shipped to public pages

## Related Files

- `apps/web/src/components/admin/PostEditor.tsx`
- `docs/modules/blog-posts.md`
- `docs/modules/admin.md`
