import type { Metadata } from 'next';
import Link from 'next/link';
import { getSettings } from '@/lib/content-api';
import { buildPageMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const { siteName } = await getSettings();
  return buildPageMetadata({
    title: 'Cookie Policy',
    description: `How ${siteName} uses browser storage and advertising cookies, and how visitors can manage their choices.`,
    path: '/cookie-policy',
    siteName,
  });
}

export default async function CookiePolicyPage() {
  const { siteName } = await getSettings();

  return (
    <main id="main-content" className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Cookie Policy</h1>
      <div className="article-content mt-8">
        <p>{siteName} saves some information in your browser to remember settings. When advertising is enabled, our advertising providers may also use cookies and similar technologies.</p>
        <h2>Site settings and sign-in</h2>
        <ul>
          <li><strong>Display preference.</strong> When you choose light or dark mode, we save that choice in your browser&apos;s local storage until you change it or clear site data.</li>
          <li><strong>Admin sign-in.</strong> The admin portal uses local storage for session information when an administrator signs in. Signing out clears the saved session.</li>
        </ul>
        <h2>Advertising</h2>
        <p>
          When enabled, Google AdSense and its partners may use cookies and similar technologies to deliver and measure ads and, where permitted, personalize advertising. See <a href="https://policies.google.com/technologies/partner-sites">how Google uses information from partner sites</a>.
        </p>
        <h2>Your choices in Europe</h2>
        <p>
          Where our European advertising consent message applies, visitors in the European Economic Area, United Kingdom and Switzerland can consent, decline or manage their choices in the message. Use the “Privacy and cookie settings” link at the bottom of the page when it appears to revisit your choice.
        </p>
        <p>
          You can also clear stored site data using your browser settings. To ask about cookies or your privacy choices, see our <Link href="/privacy-policy">Privacy Policy</Link> or <Link href="/contact">contact us</Link>.
        </p>
      </div>
    </main>
  );
}
