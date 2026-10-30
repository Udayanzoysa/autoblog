/** Lowercase alphanumeric words separated by single hyphens. */
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const SLUG_MESSAGE =
  'Slug must be lowercase letters, numbers, and single hyphens';

/**
 * Derives a URL slug from free text (BR-003). Accented characters are folded to
 * ASCII so "Café Guide" and "Cafe Guide" produce the same slug and therefore
 * collide on the unique constraint rather than creating near-duplicate URLs.
 */
export function slugify(value: string, maxLength = 255): string {
  const slug = value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return slug.slice(0, maxLength).replace(/-+$/g, '');
}
