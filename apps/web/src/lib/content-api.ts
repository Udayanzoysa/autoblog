import { cache } from 'react';
import { API_BASE_URL } from './api-client';

export type ThemeMode = 'DARK' | 'LIGHT' | 'SYSTEM';
export type ButtonStyle = 'SOLID' | 'OUTLINE' | 'SOFT';
export type ButtonRadius = 'SHARP' | 'ROUNDED' | 'PILL';
export type RedirectEntityType = 'POST' | 'CATEGORY';

export interface SocialLink {
  label: string;
  url: string;
}

export interface SiteSettings {
  id: string;
  siteName: string;
  tagline: string;
  logoUrl: string | null;
  faviconUrl: string | null;
  ogImageUrl: string | null;
  logoMediaId: string | null;
  faviconMediaId: string | null;
  ogImageMediaId: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  metaKeywords: string[];
  themeMode: ThemeMode;
  accentColor: string;
  backgroundColor: string;
  surfaceColor: string;
  textColor: string;
  mutedTextColor: string;
  buttonStyle: ButtonStyle;
  buttonRadius: ButtonRadius;
  newsletterTitle: string;
  newsletterBlurb: string;
  trendingTags: string[];
  partnerTitle: string;
  partnerBody: string;
  partnerCta: string;
  partnerUrl: string;
  footerBlurb: string;
  socialLinks: SocialLink[];
  showNewsletter: boolean;
  showTrendingTags: boolean;
  showPartnerCard: boolean;
  showTrendingPosts: boolean;
  updatedAt: string;
}

export interface CategorySummary {
  id: string;
  name: string;
  slug: string;
}

export interface Category extends CategorySummary {
  description: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  metaKeywords: string[];
  publishedPostCount: number;
  updatedAt: string;
}

export interface PostSummary {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  featuredImageUrl: string | null;
  categories: CategorySummary[];
  author: {
    name: string;
    jobTitle?: string;
    employer?: { name: string; description: string };
  };
  publishedAt: string | null;
  updatedAt?: string;
}

export interface PostDetail extends PostSummary {
  content: string;
  metaTitle: string | null;
  metaDescription: string | null;
  metaKeywords: string[];
  updatedAt: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PaginationMeta;
}

export const POSTS_PER_PAGE = 7;

export function parsePageNumber(value: string | string[] | undefined): number | null {
  if (value === undefined) return 1;
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return null;

  const page = Number(value);
  // Keep the API's Prisma row offset within the signed 32-bit integer range.
  return page >= 1 && (page - 1) * POSTS_PER_PAGE <= 2_147_483_647 ? page : null;
}

async function getJson<T>(path: string): Promise<T | null> {
  // Read fresh on every request. A time-based cache would keep serving posts
  // that an admin has just unpublished or deleted, which breaks BR-001. The
  // API is co-located, so the cost is low; reintroduce caching only alongside
  // on-demand invalidation triggered by the API on publish/unpublish/delete.
  const response = await fetch(`${API_BASE_URL}${path}`, {
    cache: 'no-store',
  });

  // The API returns 404 for both missing and unpublished content (BR-001),
  // which callers turn into notFound().
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Content API request failed (${response.status}): ${path}`);
  }

  return (await response.json()) as T;
}

function listQuery(page: number, limit = POSTS_PER_PAGE): string {
  return `page=${page}&limit=${limit}`;
}

export async function getPosts(
  page = 1,
  limit = POSTS_PER_PAGE,
): Promise<Paginated<PostSummary>> {
  const result = await getJson<Paginated<PostSummary>>(
    `/posts?${listQuery(page, limit)}`,
  );
  return result ?? emptyPage(page, limit);
}

/** Deduped per request — layout, header, and pages all call this. */
export const getSettings = cache(async (): Promise<SiteSettings> => {
  const result = await getJson<{ data: SiteSettings }>('/settings');
  if (!result?.data) {
    throw new Error('Site settings are unavailable');
  }
  return result.data;
});

export const getPostBySlug = cache(async (slug: string): Promise<PostDetail | null> => {
  const result = await getJson<{ data: PostDetail }>(
    `/posts/${encodeURIComponent(slug)}`,
  );
  return result?.data ?? null;
});

export const getCategories = cache(async (): Promise<Category[]> => {
  const result = await getJson<{ data: Category[] }>('/categories');
  return result?.data ?? [];
});

export async function getCategoryBySlug(
  slug: string,
): Promise<Category | null> {
  const result = await getJson<{ data: Category }>(
    `/categories/${encodeURIComponent(slug)}`,
  );
  return result?.data ?? null;
}

export async function getPostsByCategory(
  slug: string,
  page = 1,
): Promise<Paginated<PostSummary> | null> {
  return getJson<Paginated<PostSummary>>(
    `/categories/${encodeURIComponent(slug)}/posts?${listQuery(page)}`,
  );
}

export async function resolveSlugRedirect(
  entityType: RedirectEntityType,
  slug: string,
): Promise<string | null> {
  const result = await getJson<{ data: { newSlug: string } }>(
    `/redirects?entityType=${entityType}&slug=${encodeURIComponent(slug)}`,
  );
  return result?.data.newSlug ?? null;
}

function emptyPage(
  page: number,
  limit = POSTS_PER_PAGE,
): Paginated<PostSummary> {
  return {
    data: [],
    meta: { total: 0, page, limit, totalPages: 0 },
  };
}

export function formatPublishedDate(value: string | null): string {
  if (!value) {
    return '';
  }
  return new Date(value).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}
