import type { Metadata } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export function siteOrigin(): string {
  const configuredUrl = SITE_URL.replace(/\/$/, '');

  // Vercel redirects the original production apex to the www domain.
  return configuredUrl === 'https://walletbriefly.com'
    ? 'https://www.walletbriefly.com'
    : configuredUrl;
}

export function absoluteUrl(path: string): string {
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${siteOrigin()}${normalized}`;
}

export function paginatedPath(basePath: string, page: number): string {
  return page === 1 ? basePath : `${basePath}?page=${page}`;
}

export function buildPageMetadata(input: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  imageUrl?: string | null;
  type?: 'website' | 'article';
  publishedTime?: string | null;
  modifiedTime?: string | null;
  authors?: string[];
  siteName?: string;
}): Metadata {
  const url = input.path;
  const images = input.imageUrl ? [input.imageUrl] : undefined;

  return {
    title: input.title,
    description: input.description,
    keywords: input.keywords?.length ? input.keywords : undefined,
    alternates: { canonical: url },
    openGraph: {
      type: input.type ?? 'website',
      title: input.title,
      description: input.description,
      url,
      siteName: input.siteName,
      images,
      publishedTime: input.publishedTime ?? undefined,
      modifiedTime: input.modifiedTime ?? undefined,
      authors: input.authors,
    },
    twitter: {
      card: images ? 'summary_large_image' : 'summary',
      title: input.title,
      description: input.description,
      images,
    },
  };
}

export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
