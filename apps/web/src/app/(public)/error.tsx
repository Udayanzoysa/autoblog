'use client';

export default function PublicError({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-24 text-center">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
        Something went wrong
      </h1>
      <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
        We could not load this content. The site may be temporarily unavailable.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        Try again
      </button>
    </main>
  );
}
