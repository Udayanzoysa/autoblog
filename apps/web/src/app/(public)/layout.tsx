import type { Metadata } from 'next';
import Script from 'next/script';
import type { CSSProperties, ReactNode } from 'react';
import { SiteFooter } from '@/components/public/SiteFooter';
import { SiteHeader } from '@/components/public/SiteHeader';
import { ThemeBootScript } from '@/components/public/ThemeToggle';
import { getCategories, getSettings } from '@/lib/content-api';
import { settingsToCssVars } from '@/lib/site-theme';

const ADSENSE_CLIENT_ID = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim();
// The Google tag also displays the published Privacy & messaging consent flow.
const ADSENSE_ENABLED = process.env.ADSENSE_EU_MESSAGE_PUBLISHED === '1';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const title = settings.metaTitle?.trim() || settings.siteName;
  const description = settings.metaDescription?.trim() || settings.tagline;
  const ogImage = settings.ogImageUrl ?? settings.logoUrl;

  return {
    title: {
      default: title,
      template: `%s | ${settings.siteName}`,
    },
    description,
    keywords: settings.metaKeywords?.length
      ? settings.metaKeywords
      : undefined,
    icons: settings.faviconUrl ? { icon: settings.faviconUrl } : undefined,
    alternates: { canonical: '/' },
    openGraph: {
      siteName: settings.siteName,
      type: 'website',
      title,
      description,
      url: '/',
      images: ogImage ? [ogImage] : undefined,
    },
    twitter: {
      card: ogImage ? 'summary_large_image' : 'summary',
      title,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
    other: ADSENSE_CLIENT_ID
      ? { 'google-adsense-account': ADSENSE_CLIENT_ID }
      : undefined,
  };
}

export default async function PublicLayout({ children }: { children: ReactNode }) {
  const [settings, categories] = await Promise.all([
    getSettings(),
    getCategories(),
  ]);

  const cssVars = settingsToCssVars(settings) as CSSProperties;

  const apiOrigin = (() => {
    try {
      return new URL(
        process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api/v1',
      ).origin;
    } catch {
      return null;
    }
  })();

  return (
    <div className="public-site flex min-h-screen flex-col" style={cssVars}>
      {apiOrigin && (
        <>
          <link rel="preconnect" href={apiOrigin} crossOrigin="anonymous" />
          <link rel="dns-prefetch" href={apiOrigin} />
        </>
      )}
      {ADSENSE_CLIENT_ID && ADSENSE_ENABLED && (
        <Script
          id="adsense-init"
          async
          strategy="afterInteractive"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`}
          crossOrigin="anonymous"
        />
      )}
      <ThemeBootScript themeMode={settings.themeMode} />
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <SiteHeader settings={settings} categories={categories} />
      <div className="flex-1">{children}</div>
      <SiteFooter settings={settings} categories={categories} />
    </div>
  );
}
