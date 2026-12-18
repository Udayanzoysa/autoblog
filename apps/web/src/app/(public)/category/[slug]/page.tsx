import type { Metadata } from 'next';
import Link from 'next/link';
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
      className="mx-auto w-full max-w-[77rem] space-y-10 px-4 py-10 sm:px-6 sm:py-14"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(schema) }}
      />

      <header className="max-w-2xl">
        <Link
          href="/#articles"
          className="inline-block py-2 text-sm font-semibold text-[var(--accent-text)] underline-offset-4 hover:underline focus-visible:outline-2"
        >
          ← All articles
        </Link>
        <h1 className="mt-3 text-4xl font-bold tracking-tight wrap-break-word sm:text-5xl">
          {category.name}
        </h1>
        {category.description && (
          <p className="mt-3 text-[var(--muted)]">{category.description}</p>
        )}
      </header>

      <section aria-label={`${category.name} articles`}>
        {posts.data.length === 0 ? (
          <p className="border-t border-[var(--blog-rule)] pt-5 text-[var(--muted)]">
            Nothing published in this category yet.
          </p>
        ) : (
          <div className="grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 lg:gap-y-12">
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

      <Sidebar settings={settings} trendingPosts={latest.data} layout="row" />
    </main>
  );
}
