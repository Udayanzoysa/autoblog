import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/seo';

const privatePaths = ['/admin', '/search'];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: ['*', 'Bingbot', 'Slurp', 'OAI-SearchBot'].map((userAgent) => ({
      userAgent,
      allow: '/',
      disallow: privatePaths,
    })),
    sitemap: absoluteUrl('/sitemap.xml'),
  };
}
