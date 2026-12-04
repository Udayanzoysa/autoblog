import sanitizeHtml from 'sanitize-html';

const RICH_TEXT_TAGS = [
  'p',
  'br',
  'hr',
  'h1',
  'h2',
  'h3',
  'strong',
  'em',
  'u',
  's',
  'mark',
  'a',
  'img',
  'ul',
  'ol',
  'li',
  'blockquote',
  'code',
  'pre',
  'figure',
  'figcaption',
  'table',
  'thead',
  'tbody',
  'tr',
  'th',
  'td',
];

/**
 * Whitelist for rich text editor output (NFR-SEC-006). Content is sanitized on
 * write so no code path can serve unsanitized HTML, and the stored value is
 * always safe to render.
 */
const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: RICH_TEXT_TAGS,
  allowedAttributes: {
    a: ['href', 'title', 'target', 'rel'],
    img: ['src', 'alt', 'title', 'width', 'height'],
    mark: ['data-color'],
    code: ['class'],
    pre: ['class'],
    th: ['colspan', 'rowspan'],
    td: ['colspan', 'rowspan'],
  },
  // `data:` is excluded so an SVG payload cannot smuggle script into an <img>.
  allowedSchemes: ['http', 'https', 'mailto'],
  allowProtocolRelative: false,
  transformTags: {
    a: (tagName, attribs) => ({
      tagName,
      attribs: attribs.target
        ? { ...attribs, rel: 'noopener noreferrer' }
        : attribs,
    }),
  },
};

export function sanitizeRichText(
  html: string,
  excludedTags?: readonly string[],
): string {
  return sanitizeHtml(
    html,
    excludedTags
      ? {
          ...OPTIONS,
          allowedTags: RICH_TEXT_TAGS.filter(
            (tag) => !excludedTags.includes(tag),
          ),
        }
      : OPTIONS,
  );
}

/** Strips every tag — for excerpts and meta descriptions, which must be plain text. */
export function stripTags(value: string): string {
  return sanitizeHtml(value, { allowedTags: [], allowedAttributes: {} }).trim();
}
