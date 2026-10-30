import Link from 'next/link';
import { formatPublishedDate, type PostSummary } from '@/lib/content-api';
import {
  authorInitials,
  estimateReadTimeMinutes,
  formatReadTime,
} from '@/lib/read-time';
import { OptimizedImage } from './OptimizedImage';

export function PostCard({
  post,
  priority = false,
}: {
  post: PostSummary;
  priority?: boolean;
}) {
  const category = post.categories[0];
  const readTime = formatReadTime(estimateReadTimeMinutes(post.excerpt));

  return (
    <article className="group flex flex-col overflow-hidden rounded-[1rem] bg-[var(--surface)] shadow-[0_0_0_1px_color-mix(in_srgb,var(--text)_6%,transparent)] transition motion-safe:hover:-translate-y-0.5 motion-safe:hover:shadow-[0_18px_40px_-28px_color-mix(in_srgb,var(--accent)_55%,transparent)]">
      <Link
        href={`/blog/${post.slug}`}
        className="relative block aspect-[16/10] overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        aria-label={post.title}
      >
        {post.featuredImageUrl ? (
          <OptimizedImage
            src={post.featuredImageUrl}
            alt={post.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 420px"
            className="object-cover transition duration-500 motion-safe:group-hover:scale-[1.03]"
            priority={priority}
            quality={70}
          />
        ) : (
          <div className="flex h-full w-full items-end bg-[radial-gradient(circle_at_30%_20%,color-mix(in_srgb,var(--accent)_30%,transparent),transparent_50%),var(--bg)] p-4">
            <span className="font-[family-name:var(--font-display)] text-lg text-[var(--text)]">
              {post.title.slice(0, 28)}
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
          {category && (
            <Link
              href={`/category/${category.slug}`}
              className="font-medium uppercase tracking-[0.12em] text-[var(--accent-text)] transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              {category.name}
            </Link>
          )}
          {post.publishedAt && (
            <>
              <span aria-hidden>·</span>
              <time dateTime={post.publishedAt}>
                {formatPublishedDate(post.publishedAt)}
              </time>
            </>
          )}
          <span aria-hidden>·</span>
          <span>{readTime}</span>
        </div>

        <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold leading-snug tracking-tight text-[var(--text)]">
          <Link
            href={`/blog/${post.slug}`}
            className="transition hover:text-[var(--accent-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            {post.title}
          </Link>
        </h2>

        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-[var(--muted)]">
          {post.excerpt}
        </p>

        <div className="mt-5 flex items-center gap-3 text-sm text-[var(--muted)]">
          <span
            className="inline-flex size-8 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--accent)_18%,transparent)] text-xs font-semibold text-[var(--accent-text)]"
            aria-hidden
          >
            {authorInitials(post.author.name)}
          </span>
          <span>{post.author.name}</span>
        </div>
      </div>
    </article>
  );
}
