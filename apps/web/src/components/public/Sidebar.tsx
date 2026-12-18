import Link from 'next/link';
import type { PostSummary, SiteSettings } from '@/lib/content-api';
import { buttonClasses } from '@/lib/site-theme';

export function Sidebar({
  settings,
  trendingPosts = [],
  layout = 'sidebar',
}: {
  settings: SiteSettings;
  trendingPosts?: PostSummary[];
  layout?: 'sidebar' | 'row';
}) {
  return (
    <aside
      className={layout === 'row'
        ? 'grid gap-5 border-t border-[var(--blog-rule)] pt-8 empty:hidden sm:grid-cols-2 lg:grid-cols-4'
        : 'space-y-6 content-visibility-auto lg:sticky lg:top-24 lg:self-start'}
      aria-label="More from the site"
    >
      {settings.showNewsletter && (
        <section className="rounded-[1rem] bg-[var(--surface)] p-5 shadow-[0_0_0_1px_color-mix(in_srgb,var(--text)_6%,transparent)]">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent-text)]">
            Newsletter
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--text)]">
            {settings.newsletterTitle}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            {settings.newsletterBlurb}
          </p>
          <div className="mt-4 space-y-2">
            <label className="sr-only" htmlFor="newsletter-email">
              Email
            </label>
            <input
              id="newsletter-email"
              type="email"
              placeholder="you@company.com"
              disabled
              aria-disabled="true"
              className="w-full rounded-[var(--button-radius)] border border-[color-mix(in_srgb,var(--text)_14%,transparent)] bg-[var(--bg)] px-3 py-2.5 text-sm text-[var(--muted)]"
            />
            <button
              type="button"
              disabled
              aria-disabled="true"
              className={`${buttonClasses(settings.buttonStyle)} w-full rounded-[var(--button-radius)] opacity-80`}
              title="Newsletter capture arrives in a later release"
            >
              Subscribe
            </button>
            <p className="text-xs text-[var(--muted)]">
              Email capture is not enabled yet.
            </p>
          </div>
        </section>
      )}

      {settings.showTrendingTags && settings.trendingTags.length > 0 && (
        <section className="rounded-[1rem] bg-[var(--surface)] p-5 shadow-[0_0_0_1px_color-mix(in_srgb,var(--text)_6%,transparent)]">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
            Trending tags
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {settings.trendingTags.map((tag) => (
              <li key={tag}>
                <span className="inline-flex rounded-[var(--button-radius)] bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] px-2.5 py-1 text-xs font-medium text-[var(--accent-text)]">
                  #{tag}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {settings.showPartnerCard && (
        <section className="rounded-[1rem] border border-[color-mix(in_srgb,var(--accent)_35%,transparent)] bg-[linear-gradient(160deg,color-mix(in_srgb,var(--accent)_16%,var(--surface)),var(--surface))] p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent-text)]">
            Partner
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--text)]">
            {settings.partnerTitle}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            {settings.partnerBody}
          </p>
          <a
            href={settings.partnerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${buttonClasses(settings.buttonStyle)} mt-4 rounded-[var(--button-radius)]`}
          >
            {settings.partnerCta}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </section>
      )}

      {settings.showTrendingPosts && trendingPosts.length > 0 && (
        <section className="rounded-[1rem] bg-[var(--surface)] p-5 shadow-[0_0_0_1px_color-mix(in_srgb,var(--text)_6%,transparent)]">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
            Trending
          </h2>
          <ol className="mt-4 space-y-4">
            {trendingPosts.slice(0, 4).map((post, index) => (
              <li key={post.id} className="flex gap-3">
                <span
                  className="pt-1 font-[family-name:var(--font-display)] text-lg leading-none text-[var(--accent-text)]"
                  aria-hidden
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="block py-1.5 text-sm font-medium leading-snug text-[var(--text)] transition hover:text-[var(--accent-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    {post.title}
                  </Link>
                  {post.categories[0] && (
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      {post.categories[0].name}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
    </aside>
  );
}
