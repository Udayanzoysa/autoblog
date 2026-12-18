import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArticleToc } from '@/components/public/ArticleToc';
import { OptimizedImage } from '@/components/public/OptimizedImage';
import { Sidebar } from '@/components/public/Sidebar';
import {
  formatPublishedDate,
  getPostBySlug,
  getPosts,
  getSettings,
  type PostDetail,
} from '@/lib/content-api';
import {
  authorInitials,
  estimateReadTimeMinutes,
  formatReadTime,
} from '@/lib/read-time';
import { buildPageMetadata, jsonLdScript, siteOrigin } from '@/lib/seo';

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return { title: 'Article not found' };
  }

  const settings = await getSettings();
  const title = post.metaTitle?.trim() || post.title;
  const description = post.metaDescription?.trim() || post.excerpt;

  return buildPageMetadata({
    title,
    description,
    path: `/blog/${post.slug}`,
    keywords: post.metaKeywords,
    imageUrl: post.featuredImageUrl,
    type: 'article',
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,
    authors: [post.author.name],
    siteName: settings.siteName,
  });
}

/**
 * Identical for every post regardless of origin — the public API does not
 * expose `source`, so AI and manual posts are indistinguishable (BR-AI-013).
 */
function articleSchema(
  post: PostDetail,
  siteUrl: string,
  siteName: string,
) {
  const primaryCategory = post.categories[0];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: post.metaTitle?.trim() || post.title,
        description: post.metaDescription?.trim() || post.excerpt,
        author: {
          '@type': 'Person',
          name: post.author.name,
          jobTitle: post.author.jobTitle,
          worksFor: post.author.employer
            ? { '@type': 'Organization', ...post.author.employer }
            : undefined,
        },
        publisher: {
          '@type': 'Organization',
          '@id': `${siteUrl}/#organization`,
          name: siteName,
          url: siteUrl,
        },
        datePublished: post.publishedAt ?? undefined,
        dateModified: post.updatedAt,
        image: post.featuredImageUrl ?? undefined,
        keywords: post.metaKeywords?.length
          ? post.metaKeywords.join(', ')
          : undefined,
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': `${siteUrl}/blog/${post.slug}`,
        },
        articleSection: post.categories.map((category) => category.name),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: siteUrl,
          },
          ...(primaryCategory
            ? [
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: primaryCategory.name,
                  item: `${siteUrl}/category/${primaryCategory.slug}`,
                },
                {
                  '@type': 'ListItem',
                  position: 3,
                  name: post.title,
                  item: `${siteUrl}/blog/${post.slug}`,
                },
              ]
            : [
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: post.title,
                  item: `${siteUrl}/blog/${post.slug}`,
                },
              ]),
        ],
      },
    ],
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const [post, settings, latest] = await Promise.all([
    getPostBySlug(slug),
    getSettings(),
    getPosts(1, 6),
  ]);

  if (!post) {
    notFound();
  }

  const siteUrl = siteOrigin();
  const readTime = formatReadTime(estimateReadTimeMinutes(post.content));
  const related = latest.data
    .filter((item) => item.id !== post.id)
    .slice(0, 4);

  return (
    <main id="main-content">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(
            articleSchema(post, siteUrl, settings.siteName),
          ),
        }}
      />

      {post.featuredImageUrl && (
        <div className="relative h-[min(42vh,420px)] w-full overflow-hidden border-b border-[color-mix(in_srgb,var(--text)_10%,transparent)]">
          <OptimizedImage
            src={post.featuredImageUrl}
            alt={post.title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
            quality={70}
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent,color-mix(in_srgb,var(--bg)_75%,transparent))]" />
        </div>
      )}

      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <article>
          <nav className="mb-6 text-sm text-[var(--muted)]" aria-label="Breadcrumb">
            <Link
              href="/"
              className="hover:text-[var(--accent-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              Home
            </Link>
            {post.categories[0] && (
              <>
                <span className="mx-2" aria-hidden>
                  /
                </span>
                <Link
                  href={`/category/${post.categories[0].slug}`}
                  className="hover:text-[var(--accent-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  {post.categories[0].name}
                </Link>
              </>
            )}
            <span className="mx-2" aria-hidden>
              /
            </span>
            <span className="text-[var(--text)]">Article</span>
          </nav>

          <header className="mb-8 max-w-3xl">
            <div className="mb-4 flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.14em] text-[var(--accent-text)]">
              {post.categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/category/${category.slug}`}
                  className="hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  {category.name}
                </Link>
              ))}
              <span className="normal-case tracking-normal text-[var(--muted)]">
                {readTime}
              </span>
            </div>

            <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold leading-tight tracking-tight text-[var(--text)] sm:text-5xl">
              {post.title}
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-[var(--muted)]">
              <span
                className="inline-flex size-9 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--accent)_18%,transparent)] text-xs font-semibold text-[var(--accent-text)]"
                aria-hidden
              >
                {authorInitials(post.author.name)}
              </span>
              <span>
                {post.author.name}
                {post.publishedAt &&
                  ` · ${formatPublishedDate(post.publishedAt)}`}
                {post.author.jobTitle && (
                  <span className="mt-0.5 block text-xs">
                    {post.author.jobTitle}
                    {post.author.employer && ` at ${post.author.employer.name}`}
                  </span>
                )}
              </span>
            </div>
          </header>

          {/* The API sanitizes stored HTML and strips image loading attributes. */}
          <div
            id="article-body"
            className="article-content max-w-3xl"
            dangerouslySetInnerHTML={{
              __html: post.content.replace(/<img(?=[\s/>])/gi, '<img loading="lazy" decoding="async"'),
            }}
          />

          <aside
            aria-label="Financial Educational Disclaimer"
            className="mt-10 max-w-3xl rounded-[0.75rem] border border-[color-mix(in_srgb,var(--text)_12%,transparent)] bg-[var(--surface)] p-4 text-xs leading-relaxed text-[var(--muted)]"
          >
            <strong className="font-semibold text-[var(--text)]">
              Editorial &amp; Financial Disclaimer:
            </strong>{' '}
            This article is for informational and educational purposes only and
            does not constitute individualized financial, investment, tax, or
            legal advice. Read our full{' '}
            <Link
              href="/terms"
              className="underline underline-offset-2 hover:text-[var(--accent-text)]"
            >
              Terms &amp; Disclaimer
            </Link>{' '}
            and{' '}
            <Link
              href="/about"
              className="underline underline-offset-2 hover:text-[var(--accent-text)]"
            >
              Editorial Policy
            </Link>
            .
          </aside>

          {post.categories.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2 border-t border-[color-mix(in_srgb,var(--text)_10%,transparent)] pt-8">
              {post.categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/category/${category.slug}`}
                  className="rounded-[var(--button-radius)] bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] px-3 py-1 text-xs font-medium text-[var(--accent-text)]"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          )}

          {related.length > 0 && (
            <section className="mt-12" aria-labelledby="related-heading">
              <h2
                id="related-heading"
                className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[var(--text)]"
              >
                Related articles
              </h2>
              <ul className="mt-5 space-y-3">
                {related.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={`/blog/${item.slug}`}
                      className="text-[var(--muted)] transition hover:text-[var(--accent-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    >
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>

        <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <ArticleToc contentSelector="#article-body" />
          <Sidebar settings={settings} trendingPosts={related} />
        </div>
      </div>
    </main>
  );
}
