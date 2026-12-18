import { NextResponse, type NextRequest } from 'next/server';

const API_BASE_URL =
  process.env.API_INTERNAL_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  'http://localhost:3001/api/v1';

const southAsianCountries = new Set(['AF', 'BD', 'BT', 'IN', 'LK', 'MV', 'NP', 'PK']);

async function isSouthAsiaRestricted(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/settings`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(1_500),
    });
    if (!response.ok) return false;

    const settings = (await response.json()) as { data?: { restrictSouthAsia?: boolean } };
    return settings?.data?.restrictSouthAsia === true;
  } catch {
    return false;
  }
}

/**
 * Emit a true 301 for renamed post/category slugs. Next.js
 * `permanentRedirect()` uses 308; Google treats both as permanent, but the
 * product SEO plan requires 301 for ranking continuity.
 */
export async function middleware(request: NextRequest) {
  // Only use the country assigned by the hosting edge on Vercel.
  const country = process.env.VERCEL === '1'
    ? request.headers.get('x-vercel-ip-country')
    : null;
  if (country && southAsianCountries.has(country.toUpperCase()) && await isSouthAsiaRestricted()) {
    return new NextResponse('WalletBriefly articles are unavailable in your region.', {
      status: 403,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'private, no-store',
      },
    });
  }

  const { pathname } = request.nextUrl;
  const blogMatch = pathname.match(/^\/blog\/([^/]+)\/?$/);
  const categoryMatch = pathname.match(/^\/category\/([^/]+)\/?$/);

  let entityType: 'POST' | 'CATEGORY' | null = null;
  let slug: string | null = null;
  let prefix = '';

  if (blogMatch) {
    entityType = 'POST';
    slug = decodeURIComponent(blogMatch[1]);
    prefix = '/blog';
  } else if (categoryMatch) {
    entityType = 'CATEGORY';
    slug = decodeURIComponent(categoryMatch[1]);
    prefix = '/category';
  }

  if (!entityType || !slug) {
    return NextResponse.next();
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/redirects?entityType=${entityType}&slug=${encodeURIComponent(slug)}`,
      { cache: 'no-store' },
    );

    if (!response.ok) {
      return NextResponse.next();
    }

    const body = (await response.json()) as { data?: { newSlug?: string } };
    const newSlug = body.data?.newSlug;
    if (!newSlug || newSlug === slug) {
      return NextResponse.next();
    }

    const destination = request.nextUrl.clone();
    destination.pathname = `${prefix}/${newSlug}`;
    return NextResponse.redirect(destination, 301);
  } catch {
    return NextResponse.next();
  }
}

export const config = {
  matcher: ['/', '/blog/:path*', '/category/:path*', '/search'],
};
