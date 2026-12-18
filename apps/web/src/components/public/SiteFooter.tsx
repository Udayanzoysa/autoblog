import Link from 'next/link';
import type { Category, SiteSettings } from '@/lib/content-api';

export function SiteFooter({
  settings,
  categories,
}: {
  settings: SiteSettings;
  categories: Category[];
}) {
  const navCategories = categories
    .filter((category) => category.publishedPostCount > 0)
    .slice(0, 6);

  return (
    <footer className="mt-auto border-t border-[color-mix(in_srgb,var(--text)_10%,transparent)] bg-[var(--surface)]">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-[family-name:var(--font-display)] text-xl font-semibold text-[var(--text)]">
            {settings.siteName}
          </p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-[var(--muted)]">
            {settings.footerBlurb}
          </p>
          {settings.socialLinks.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-2 text-sm">
              {settings.socialLinks.map((link) => (
                <li key={`${link.label}-${link.url}`}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center rounded-md px-2 text-[var(--muted)] transition hover:text-[var(--accent-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    {link.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
            Topics
          </p>
          <ul className="mt-4 space-y-1 text-sm">
            {navCategories.map((category) => (
              <li key={category.id}>
                <Link
                  href={`/category/${category.slug}`}
                  className="inline-flex min-h-11 items-center text-[var(--text)] transition hover:text-[var(--accent-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
            Company &amp; Legal
          </p>
          <ul className="mt-4 space-y-1 text-sm text-[var(--muted)]">
            <li>
              <Link
                href="/about"
                className="inline-flex min-h-11 items-center transition hover:text-[var(--accent-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                About &amp; Editorial Policy
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className="inline-flex min-h-11 items-center transition hover:text-[var(--accent-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                Contact Us
              </Link>
            </li>
            <li>
              <Link
                href="/privacy-policy"
                className="inline-flex min-h-11 items-center transition hover:text-[var(--accent-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link
                href="/cookie-policy"
                className="inline-flex min-h-11 items-center transition hover:text-[var(--accent-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                Cookie Policy
              </Link>
            </li>
            <li>
              <Link
                href="/terms"
                className="inline-flex min-h-11 items-center transition hover:text-[var(--accent-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                Terms &amp; Disclaimer
              </Link>
            </li>
            <li>
              <Link
                href="/admin/login"
                className="inline-flex min-h-11 items-center transition hover:text-[var(--accent-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                Admin Portal
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[color-mix(in_srgb,var(--text)_8%,transparent)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-4 text-xs text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {new Date().getFullYear()} {settings.siteName}. All rights reserved.</p>
          <p className="max-w-xl sm:text-right">
            Educational personal finance content only. Not individualized financial, tax, or investment advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
