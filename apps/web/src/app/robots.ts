import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // The admin portal and internal search stub must never be indexed.
      disallow: ['/admin', '/search'],
    },
    sitemap: absoluteUrl('/sitemap.xml'),
  };
}
