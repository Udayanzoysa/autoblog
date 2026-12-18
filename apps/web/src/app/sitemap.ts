import type { MetadataRoute } from 'next';
import { getCategories, getPosts, type PostSummary } from '@/lib/content-api';
import { absoluteUrl } from '@/lib/seo';

/** Guards against an unbounded loop if the API ever reports a wrong page count. */
const MAX_PAGES = 100;
const SITEMAP_POSTS_PER_PAGE = 50;

async function getAllPublishedPosts(): Promise<PostSummary[]> {
  const first = await getPosts(1, SITEMAP_POSTS_PER_PAGE);
  const posts = [...first.data];

  const lastPage = Math.min(first.meta.totalPages, MAX_PAGES);
  for (let page = 2; page <= lastPage; page += 1) {
    const next = await getPosts(page, SITEMAP_POSTS_PER_PAGE);
    posts.push(...next.data);
  }

  return posts;
}

const STATIC_TRUST_PATHS = ['/about', '/contact', '/privacy-policy', '/cookie-policy', '/terms'];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, categories] = await Promise.all([
    getAllPublishedPosts(),
    getCategories(),
  ]);

  return [
    {
      url: absoluteUrl('/'),
      changeFrequency: 'daily',
      priority: 1,
    },
    ...STATIC_TRUST_PATHS.map((path) => ({
      url: absoluteUrl(path),
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    })),
    ...categories.map((category) => ({
      url: absoluteUrl(`/category/${category.slug}`),
      lastModified: category.updatedAt
        ? new Date(category.updatedAt)
        : undefined,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    })),
    ...posts.map((post) => {
      // Older API deployments expose only the publication date in lists.
      const lastModified = post.updatedAt ?? post.publishedAt;
      return {
        url: absoluteUrl(`/blog/${post.slug}`),
        lastModified: lastModified ? new Date(lastModified) : undefined,
        changeFrequency: 'monthly' as const,
        priority: 0.8,
      };
    }),
  ];
}
