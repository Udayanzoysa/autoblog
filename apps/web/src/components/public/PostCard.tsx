import Link from 'next/link';
import { formatPublishedDate, type PostSummary } from '@/lib/content-api';
import { estimateReadTimeMinutes, formatReadTime } from '@/lib/read-time';
import { OptimizedImage } from './OptimizedImage';

export function PostCard({
  post,
  priority = false,
  heading: Heading = 'h2',
}: {
  post: PostSummary;
  priority?: boolean;
  heading?: 'h2' | 'h3';
}) {
  const category = post.categories[0];

  return (
    <article className="group relative flex h-full min-w-0 flex-col">
      {post.featuredImageUrl && (
        <div className="relative mb-4 aspect-[3/2] overflow-hidden rounded-lg bg-[var(--blog-panel)]">
          <OptimizedImage
            src={post.featuredImageUrl}
            alt=""
            fill
            sizes="(min-width: 1232px) 379px, (min-width: 1024px) calc((100vw - 6rem) / 3), (min-width: 640px) calc((100vw - 4.5rem) / 2), calc(100vw - 2rem)"
            className="object-cover"
            priority={priority}
            quality={70}
          />
        </div>
      )}
      {category && (
        <Link
          href={`/category/${category.slug}`}
          className="relative z-10 mb-2 inline-flex min-h-6 items-center gap-2 self-start text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <span aria-hidden className="h-4 w-3 rounded-t-[2px] bg-[var(--accent-text)]" />
          {category.name}
        </Link>
      )}
      <Heading className="text-[1.25rem] leading-snug font-bold tracking-tight text-pretty wrap-break-word sm:text-[1.375rem]">
        <Link
          href={`/blog/${post.slug}`}
            className="underline-offset-4 after:absolute after:inset-0 after:rounded-lg group-hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {post.title}
        </Link>
      </Heading>
      {post.excerpt && (
        <p className="mt-2 line-clamp-3 text-[0.9375rem] leading-relaxed text-[var(--muted)]">{post.excerpt}</p>
      )}
      <p className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-3 text-sm text-[var(--muted)]">
        <span>{post.author.name}</span>
        {post.publishedAt && (
          <>
            <span aria-hidden>·</span>
            <time dateTime={post.publishedAt}>{formatPublishedDate(post.publishedAt)}</time>
          </>
        )}
        <span aria-hidden>·</span>
        <span>{formatReadTime(estimateReadTimeMinutes(post.excerpt))}</span>
      </p>
    </article>
  );
}
