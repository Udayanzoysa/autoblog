import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FeaturedHero } from '@/components/public/FeaturedHero';
import { Pagination } from '@/components/public/Pagination';
import { PostCard } from '@/components/public/PostCard';
import { Sidebar } from '@/components/public/Sidebar';
import {
  getCategories,
  getPosts,
  getSettings,
  parsePageNumber,
  type SiteSettings,
} from '@/lib/content-api';
import {
  absoluteUrl,
  buildPageMetadata,
  jsonLdScript,
  paginatedPath,
  siteOrigin,
} from '@/lib/seo';

interface HomePageProps {
  searchParams: Promise<{ page?: string | string[] }>;
}

export async function generateMetadata({ searchParams }: HomePageProps): Promise<Metadata> {
  const { page } = await searchParams;
  const currentPage = parsePageNumber(page);
  if (currentPage === null) notFound();
  if (currentPage === 1) return {};

  const settings = await getSettings();
  return buildPageMetadata({
    title: `Latest articles – Page ${currentPage}`,
    description: settings.metaDescription?.trim() || settings.tagline,
    path: paginatedPath('/', currentPage),
    imageUrl: settings.ogImageUrl ?? settings.logoUrl,
    siteName: settings.siteName,
  });
}

function HomeJsonLd({ settings }: { settings: SiteSettings }) {
  const origin = siteOrigin();
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: settings.siteName,
        url: origin,
        description: settings.metaDescription?.trim() || settings.tagline,
        publisher: { '@id': `${origin}/#organization` },
      },
      {
        '@type': 'Organization',
        '@id': `${origin}/#organization`,
        name: settings.siteName,
        url: origin,
        logo: settings.logoUrl ? absoluteUrl(settings.logoUrl) : undefined,
        sameAs: settings.socialLinks.map((link) => link.url),
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLdScript(schema) }}
    />
  );
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const { page } = await searchParams;
  const currentPage = parsePageNumber(page);
  if (currentPage === null) notFound();

  const [settings, { data: posts, meta }, categories] = await Promise.all([
    getSettings(),
    getPosts(currentPage),
    getCategories(),
  ]);
  if (currentPage > Math.max(1, meta.totalPages)) notFound();

  const featured = currentPage === 1 ? posts[0] : undefined;
  const gridPosts = featured ? posts.slice(1) : posts;
  const publishedCategories = categories.filter((category) => category.publishedPostCount > 0);
  const FeedHeading = featured ? 'h2' : 'h1';

  return (
    <main id="main-content" className="mx-auto w-full max-w-[77rem] space-y-10 px-4 py-6 sm:space-y-16 sm:px-6 sm:py-14">
      {currentPage === 1 && <HomeJsonLd settings={settings} />}
      {featured && <FeaturedHero post={featured} settings={settings} />}

      {currentPage === 1 && publishedCategories.length > 0 && (
        <section id="categories" className="scroll-mt-24" aria-labelledby="categories-heading">
          <h2 id="categories-heading" className="mb-5 text-2xl font-bold tracking-tight">
            Browse by category
          </h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {publishedCategories.map((category) => (
              <li key={category.id} className="min-w-0">
                <Link
                  href={`/category/${category.slug}`}
                  className="flex h-full flex-col justify-between gap-3 rounded-lg border border-[var(--blog-rule)] bg-[var(--blog-panel)] p-4 transition hover:border-[var(--accent-text)] focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <span className="leading-snug font-semibold wrap-break-word">{category.name}</span>
                  <span className="flex items-center justify-between gap-2 text-xs text-[var(--muted)]">
                    {category.publishedPostCount} {category.publishedPostCount === 1 ? 'article' : 'articles'}
                    <span className="text-base text-[var(--accent-text)]" aria-hidden>↗</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section id="articles" className="scroll-mt-24" aria-labelledby="latest-heading">
        <FeedHeading id="latest-heading" className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">
          {currentPage === 1 ? 'Latest articles' : `Latest articles – Page ${currentPage}`}
        </FeedHeading>
        {gridPosts.length > 0 ? (
          <div className="grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 lg:gap-y-12">
            {gridPosts.map((post, index) => (
              <PostCard key={post.id} post={post} heading={featured ? 'h3' : 'h2'} priority={!featured && index === 0} />
            ))}
          </div>
        ) : (
          <p className="border-t border-[var(--blog-rule)] pt-5 text-[var(--muted)]">
            {featured ? 'More articles will appear here as they’re published.' : 'No articles have been published yet.'}
          </p>
        )}

        <Pagination page={meta.page} totalPages={meta.totalPages} basePath="/" />
      </section>

      <Sidebar settings={settings} trendingPosts={gridPosts} layout="row" />
    </main>
  );
}
