import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Search Articles',
  robots: {
    index: false,
    follow: true,
  },
};

export default async function SearchStubPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-text)]">
        Search
      </p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold text-[var(--text)]">
        Coming soon
      </h1>
      <p className="mt-3 text-[var(--muted)]">
        Full-text search lands with the Search module.
        {q ? (
          <>
            {' '}
            Your query was <span className="text-[var(--text)]">&ldquo;{q}&rdquo;</span>.
          </>
        ) : null}
      </p>
      <Link
        href="/"
        className="mt-8 inline-block text-sm text-[var(--accent)] underline underline-offset-4"
      >
        Back to home
      </Link>
    </main>
  );
}
