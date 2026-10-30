import { Suspense } from 'react';
import { FeaturedHero } from '@/components/public/FeaturedHero';
import { Pagination } from '@/components/public/Pagination';
import { PostCard } from '@/components/public/PostCard';
import { Sidebar } from '@/components/public/Sidebar';
import { getPosts, getSettings } from '@/lib/content-api';
import { absoluteUrl, jsonLdScript, siteOrigin } from '@/lib/seo';

async function HomeJsonLd() {
  const settings = await getSettings();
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

function HomeFallback() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6" aria-hidden>
      <div className="h-64 animate-pulse rounded-[1rem] bg-[var(--surface)]" />
      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        <div className="h-72 animate-pulse rounded-[1rem] bg-[var(--surface)]" />
        <div className="h-72 animate-pulse rounded-[1rem] bg-[var(--surface)]" />
      </div>
    </div>
  );
}

async function HomeFeed({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const currentPage = Math.max(1, Number(page) || 1);
  const [settings, { data: posts, meta }] = await Promise.all([
    getSettings(),
    getPosts(currentPage),
  ]);

  const featured = currentPage === 1 ? posts[0] : undefined;
  const gridPosts = currentPage === 1 ? posts.slice(1) : posts;
  const trendingPosts = posts.filter((post) => post.id !== featured?.id);

  return (
    <>
      {featured && <FeaturedHero post={featured} settings={settings} />}

      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        {posts.length === 0 ? (
          <p className="rounded-[1rem] border border-dashed border-[color-mix(in_srgb,var(--text)_20%,transparent)] px-6 py-16 text-center text-sm text-[var(--muted)]">
            No articles have been published yet. Check back soon.
          </p>
        ) : (
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px]">
            <section aria-labelledby="latest-heading">
              <div className="mb-8">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-text)]">
                  Feed
                </p>
                <h2
                  id="latest-heading"
                  className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--text)]"
                >
                  Latest Discourse
                </h2>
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
    </>
  );
}

export default function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  return (
    <main id="main-content">
      <Suspense fallback={null}>
        <HomeJsonLd />
      </Suspense>
      <Suspense fallback={<HomeFallback />}>
        <HomeFeed searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
