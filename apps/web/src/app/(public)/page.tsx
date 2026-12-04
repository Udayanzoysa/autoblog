import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { FeaturedHero } from '@/components/public/FeaturedHero';
import { Pagination } from '@/components/public/Pagination';
import { PostCard } from '@/components/public/PostCard';
import { Sidebar } from '@/components/public/Sidebar';
import {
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

  const [settings, { data: posts, meta }] = await Promise.all([
    getSettings(),
    getPosts(currentPage),
  ]);
  if (currentPage > Math.max(1, meta.totalPages)) notFound();

  const featured = currentPage === 1 ? posts[0] : undefined;
  const gridPosts = currentPage === 1 ? posts.slice(1) : posts;
  const trendingPosts = posts.filter((post) => post.id !== featured?.id);
  const FeedHeading = featured ? 'h2' : 'h1';

  return (
    <main id="main-content">
      {currentPage === 1 && <HomeJsonLd settings={settings} />}
      {featured && <FeaturedHero post={featured} settings={settings} />}

      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        {posts.length === 0 ? (
          <div className="rounded-[1rem] border border-dashed border-[color-mix(in_srgb,var(--text)_20%,transparent)] px-6 py-16 text-center">
            <h1 className="text-2xl font-semibold text-[var(--text)]">Latest articles</h1>
            <p className="mt-3 text-sm text-[var(--muted)]">
              No articles have been published yet. Check back soon.
            </p>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px]">
            <section aria-labelledby="latest-heading">
              <div className="mb-8">
                <FeedHeading
                  id="latest-heading"
                  className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--text)]"
                >
                  {currentPage === 1 ? 'Latest articles' : `Latest articles – Page ${currentPage}`}
                </FeedHeading>
              </div>

              {gridPosts.length === 0 ? (
                <p className="text-sm text-[var(--muted)]">
                  You&apos;re viewing the featured article above.
                </p>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2">
                  {gridPosts.map((post, index) => (
                    <PostCard
                      key={post.id}
                      post={post}
                      priority={!featured && index === 0}
                    />
                  ))}
                </div>
              )}

              <Pagination
                page={meta.page}
                totalPages={meta.totalPages}
                basePath="/"
              />
            </section>

            <Sidebar settings={settings} trendingPosts={trendingPosts} />
          </div>
        )}
      </div>
    </main>
  );
}
