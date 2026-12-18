import Link from 'next/link';
import { type PostSummary, type SiteSettings } from '@/lib/content-api';
import { buttonClasses } from '@/lib/site-theme';
import { OptimizedImage } from './OptimizedImage';

export function FeaturedHero({
  post,
  settings,
}: {
  post: PostSummary;
  settings: SiteSettings;
}) {
  return (
    <section
      className={`grid items-center gap-5 md:gap-8 lg:gap-14 ${post.featuredImageUrl ? 'md:grid-cols-2' : ''}`}
      aria-labelledby="featured-heading"
    >
      <div className="min-w-0">
        <p className="mb-3 text-sm font-semibold text-[var(--accent-text)] md:mb-4">Featured article</p>
        <h1
          id="featured-heading"
          className="max-w-3xl text-[clamp(1.85rem,7.5vw,2.5rem)] leading-[1.08] font-bold tracking-tight text-balance wrap-break-word sm:text-[2.5rem] lg:text-[3.5rem]"
        >
          {post.title}
        </h1>
        {post.excerpt && (
          <p className="mt-3 max-w-xl text-base leading-relaxed text-pretty text-[var(--muted)] md:mt-5 md:text-lg">
            {post.excerpt}
          </p>
        )}
        <div className="mt-5 flex flex-wrap gap-3 md:mt-7">
          <Link
            href={`/blog/${post.slug}`}
            className={`${buttonClasses(settings.buttonStyle)} min-h-11 rounded-full px-5`}
          >
            Read article <span className="ml-2" aria-hidden>→</span>
          </Link>
          <Link
            href="#articles"
            className="inline-flex min-h-11 items-center rounded-full border border-[var(--blog-rule)] px-5 text-sm font-semibold transition hover:bg-[var(--blog-panel)] focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            Browse articles
          </Link>
        </div>
      </div>

      {post.featuredImageUrl && (
        <div className="relative -order-1 aspect-[3/2] overflow-hidden rounded-lg bg-[var(--blog-panel)] md:order-0">
          <OptimizedImage
            src={post.featuredImageUrl}
            alt=""
            fill
            priority
            sizes="(min-width: 1232px) 564px, (min-width: 1024px) calc((100vw - 6.5rem) / 2), (min-width: 768px) calc((100vw - 5rem) / 2), (min-width: 640px) calc(100vw - 3rem), calc(100vw - 2rem)"
            className="object-cover"
            quality={70}
          />
        </div>
      )}
    </section>
  );
}
