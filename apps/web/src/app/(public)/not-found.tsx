import Link from 'next/link';

export default function PublicNotFound() {
  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-3xl px-6 py-24 text-center"
    >
      <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-[var(--text)]">
        Page not found
      </h1>
      <p className="mt-3 text-sm text-[var(--muted)]">
        The article or category you are looking for does not exist.
      </p>
      <Link
        href="/"
        className="mt-6 inline-block text-sm text-[var(--accent-text)] underline underline-offset-4"
      >
        Back to all articles
      </Link>
    </main>
  );
}
