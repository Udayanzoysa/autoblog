import Link from 'next/link';

interface PaginationProps {
  page: number;
  totalPages: number;
  /** Page 1 omits the query string so the canonical URL stays clean. */
  basePath: string;
}

export function Pagination({ page, totalPages, basePath }: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const href = (target: number) =>
    target === 1 ? basePath : `${basePath}?page=${target}`;

  const linkClass =
    'inline-flex min-h-11 items-center rounded-[var(--button-radius)] border border-[color-mix(in_srgb,var(--text)_14%,transparent)] px-4 py-2 text-sm text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]';
  const disabledClass =
    'inline-flex min-h-11 items-center rounded-[var(--button-radius)] border border-[color-mix(in_srgb,var(--text)_14%,transparent)] px-4 py-2 text-sm text-[var(--muted)]';

  return (
    <nav
      className="mt-10 flex items-center justify-between gap-4"
      aria-label="Pagination"
    >
      {page > 1 ? (
        <Link href={href(page - 1)} className={linkClass} rel="prev">
          Previous
        </Link>
      ) : (
        <span className={disabledClass} aria-disabled="true">
          Previous
        </span>
      )}

      <span className="text-sm text-[var(--muted)]">
        Page {page} of {totalPages}
      </span>

      {page < totalPages ? (
        <Link href={href(page + 1)} className={linkClass} rel="next">
          Next
        </Link>
      ) : (
        <span className={disabledClass} aria-disabled="true">
          Next
        </span>
      )}
    </nav>
  );
}
