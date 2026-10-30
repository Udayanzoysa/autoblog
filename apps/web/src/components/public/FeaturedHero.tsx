import Link from 'next/link';
import {
  formatPublishedDate,
  type PostSummary,
  type SiteSettings,
} from '@/lib/content-api';
import {
  authorInitials,
  estimateReadTimeMinutes,
  formatReadTime,
} from '@/lib/read-time';
import { buttonClasses } from '@/lib/site-theme';
import { OptimizedImage } from './OptimizedImage';

export function FeaturedHero({
  post,
  settings,
}: {
  post: PostSummary;
  settings: SiteSettings;
}) {
  const category = post.categories[0];
  const readTime = formatReadTime(estimateReadTimeMinutes(post.excerpt));

  return (
    <section
      className="relative overflow-hidden border-b border-[color-mix(in_srgb,var(--text)_10%,transparent)]"
      aria-labelledby="featured-heading"
    >
      <div className="absolute inset-0">
        {post.featuredImageUrl ? (
          <OptimizedImage
            src={post.featuredImageUrl}
            alt={post.title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
            quality={60}
          />
        ) : (
          <div className="h-full w-full bg-[radial-gradient(circle_at_20%_20%,color-mix(in_srgb,var(--accent)_35%,transparent),transparent_45%),radial-gradient(circle_at_80%_0%,color-mix(in_srgb,var(--accent)_18%,transparent),transparent_40%),var(--bg)]" />
        )}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,color-mix(in_srgb,var(--bg)_94%,transparent)_0%,color-mix(in_srgb,var(--bg)_70%,transparent)_55%,color-mix(in_srgb,var(--bg)_40%,transparent)_100%)]" />
      </div>

      <div className="relative mx-auto flex min-h-[min(58vh,480px)] w-full max-w-6xl flex-col justify-end px-4 py-12 sm:px-6 sm:py-16">
        <div className="max-w-xl">
          <div className="mb-4 flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.16em] text-[var(--accent-text)]">
            {category && <span>{category.name}</span>}
            <span className="text-[var(--muted)]" aria-hidden>
              ·
            </span>
            <span className="normal-case tracking-normal text-[var(--muted)]">
              {readTime}
            </span>
          </div>

          <h1
            id="featured-heading"
            className="text-3xl font-semibold leading-tight tracking-tight text-[var(--text)] sm:text-5xl"
          >
            {post.title}
          </h1>

          <p className="mt-4 max-w-lg text-base leading-relaxed text-[var(--muted)] sm:text-lg">
            {post.excerpt}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Link
              href={`/blog/${post.slug}`}
              className={`${buttonClasses(settings.buttonStyle)} rounded-[var(--button-radius)]`}
            >
              Read article
            </Link>

            <div className="flex items-center gap-3 text-sm text-[var(--muted)]">
              <span
                className="inline-flex size-9 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--accent)_20%,transparent)] text-xs font-semibold text-[var(--accent-text)]"
                aria-hidden
              >
                {authorInitials(post.author.name)}
              </span>
              <span>
                {post.author.name}
                {post.publishedAt &&
                  ` · ${formatPublishedDate(post.publishedAt)}`}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
