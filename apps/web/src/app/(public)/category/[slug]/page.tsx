import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Pagination } from '@/components/public/Pagination';
import { PostCard } from '@/components/public/PostCard';
import { Sidebar } from '@/components/public/Sidebar';
import {
  getCategoryBySlug,
  getPosts,
  getPostsByCategory,
  getSettings,
  parsePageNumber,
} from '@/lib/content-api';
import {
  absoluteUrl,
  buildPageMetadata,
  jsonLdScript,
  paginatedPath,
  siteOrigin,
} from '@/lib/seo';

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
}

export async function generateMetadata({
  params,
  searchParams,
}: CategoryPageProps): Promise<Metadata> {
  const [{ slug }, { page }] = await Promise.all([params, searchParams]);
  const currentPage = parsePageNumber(page);
  if (currentPage === null) notFound();

  const [category, settings] = await Promise.all([
    getCategoryBySlug(slug),
    getSettings(),
  ]);

  if (!category) {
    return { title: 'Category not found' };
  }

  const baseTitle = category.metaTitle?.trim() || category.name;
  const title = currentPage === 1 ? baseTitle : `${baseTitle} – Page ${currentPage}`;
  const description =
    category.metaDescription?.trim() ||
    category.description ||
    `Articles filed under ${category.name}.`;

  return buildPageMetadata({
    title,
    description,
    path: paginatedPath(`/category/${category.slug}`, currentPage),
    keywords: category.metaKeywords,
    imageUrl: settings.ogImageUrl ?? settings.logoUrl,
    siteName: settings.siteName,
  });
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const [{ slug }, { page }] = await Promise.all([params, searchParams]);
  const currentPage = parsePageNumber(page);
  if (currentPage === null) notFound();

  const [settings, category, posts, latest] = await Promise.all([
    getSettings(),
    getCategoryBySlug(slug),
    getPostsByCategory(slug, currentPage),
    getPosts(1, 5),
  ]);

  if (!category || !posts || currentPage > Math.max(1, posts.meta.totalPages)) {
    notFound();
  }

  const origin = siteOrigin();
  const description =
    category.metaDescription?.trim() ||
    category.description ||
    `Articles filed under ${category.name}.`;

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: category.metaTitle?.trim() || category.name,
        description,
        url: absoluteUrl(paginatedPath(`/category/${category.slug}`, currentPage)),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: origin,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: category.name,
            item: `${origin}/category/${category.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(schema) }}
      />

      <header className="mb-10 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-text)]">
          Category
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight text-[var(--text)]">
          {category.name}
        </h1>
        {category.description && (
          <p className="mt-3 text-[var(--muted)]">{category.description}</p>
        )}
      </header>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px]">
        <section>
          {posts.data.length === 0 ? (
            <p className="rounded-[1rem] border border-dashed border-[color-mix(in_srgb,var(--text)_20%,transparent)] px-6 py-16 text-center text-sm text-[var(--muted)]">
              Nothing published in this category yet.
            </p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2">
              {posts.data.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}

          <Pagination
            page={posts.meta.page}
            totalPages={posts.meta.totalPages}
            basePath={`/category/${category.slug}`}
          />
        </section>

        <Sidebar settings={settings} trendingPosts={latest.data} />
      </div>
    </main>
  );
}
