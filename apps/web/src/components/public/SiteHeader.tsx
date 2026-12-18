'use client';

import Link from 'next/link';
import { useId, useState } from 'react';
import type { Category, SiteSettings } from '@/lib/content-api';
import { OptimizedImage } from './OptimizedImage';
import { ThemeToggle } from './ThemeToggle';

export function SiteHeader({
  settings,
  categories,
}: {
  settings: SiteSettings;
  categories: Category[];
}) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const navCategories = categories.filter(
    (category) => category.publishedPostCount > 0,
  );

  return (
    <header className="sticky top-0 z-40 border-b border-[color-mix(in_srgb,var(--text)_10%,transparent)] bg-[color-mix(in_srgb,var(--bg)_92%,transparent)] backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-[77rem] items-center gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="min-w-0 text-xl font-bold tracking-tight text-[var(--text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:text-2xl"
          onClick={() => setOpen(false)}
        >
          {settings.logoUrl ? (
            <OptimizedImage
              src={settings.logoUrl}
              alt={settings.siteName}
              width={160}
              height={40}
              className="h-8 w-auto"
            />
          ) : (
            settings.siteName
          )}
        </Link>

        <nav className="ml-4 hidden items-center gap-5 text-sm font-medium md:flex" aria-label="Blog">
          <Link className="py-3 underline-offset-4 hover:underline focus-visible:outline-2" href="/#articles">
            Articles
          </Link>
          {navCategories.length > 0 && (
            <Link
              href="/#categories"
              className="py-3 underline-offset-4 hover:underline focus-visible:outline-2"
            >
              Categories
            </Link>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <form
            action="/search"
            method="get"
            className="hidden sm:block"
            role="search"
          >
            <label className="sr-only" htmlFor="site-search">
              Search articles
            </label>
            <input
              id="site-search"
              name="q"
              type="search"
              placeholder="Search…"
              autoComplete="off"
              className="w-40 rounded-[var(--button-radius)] border border-[color-mix(in_srgb,var(--text)_14%,transparent)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none placeholder:text-[var(--muted)] focus:border-[var(--accent)] lg:w-52"
            />
          </form>

          <ThemeToggle themeMode={settings.themeMode} />

          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-[var(--button-radius)] border border-[color-mix(in_srgb,var(--text)_14%,transparent)] text-[var(--text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] md:hidden"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {open && (
        <div
          id={menuId}
          className="border-t border-[color-mix(in_srgb,var(--text)_10%,transparent)] bg-[var(--bg)] px-4 py-4 md:hidden"
        >
          <form action="/search" method="get" className="mb-4" role="search">
            <label className="sr-only" htmlFor="site-search-mobile">
              Search articles
            </label>
            <input
              id="site-search-mobile"
              name="q"
              type="search"
              placeholder="Search…"
              autoComplete="off"
              className="w-full rounded-[var(--button-radius)] border border-[color-mix(in_srgb,var(--text)_14%,transparent)] bg-[var(--surface)] px-3 py-2.5 text-sm text-[var(--text)] outline-none placeholder:text-[var(--muted)]"
            />
          </form>
          <nav className="flex flex-col gap-3 text-sm" aria-label="Mobile categories">
            <Link href="/#articles" className="rounded-md py-1 font-semibold" onClick={() => setOpen(false)}>
              Articles
            </Link>
            {navCategories.map((category) => (
              <Link
                key={category.id}
                href={`/category/${category.slug}`}
                className="rounded-md py-1 text-[var(--muted)] transition hover:text-[var(--accent-text)]"
                onClick={() => setOpen(false)}
              >
                {category.name}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}

function MenuIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 7h16M4 12h16M4 17h16"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M6 6l12 12M18 6L6 18"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}
