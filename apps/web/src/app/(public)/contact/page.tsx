import type { Metadata } from 'next';
import { getSettings } from '@/lib/content-api';
import { buildPageMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return buildPageMetadata({
    title: 'Contact Us',
    description: `Get in touch with the ${settings.siteName} editorial team for reader questions, corrections, press inquiries, or partnership opportunities.`,
    path: '/contact',
    siteName: settings.siteName,
  });
}

export default async function ContactPage() {
  const settings = await getSettings();
  const contactEmail = process.env.CONTACT_EMAIL?.trim();

  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16"
    >
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-5xl">
        Contact {settings.siteName}
      </h1>

      <div className="article-content mt-8 space-y-6 text-[var(--text)]">
        {contactEmail ? (
          <p>
            For reader questions, corrections, or partnership inquiries, email{' '}
            <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
          </p>
        ) : (
          <p>A public contact email is currently unavailable.</p>
        )}
        <p>
          For information about cookies and data privacy, see our{' '}
          <a href="/privacy-policy">Privacy Policy</a>.
        </p>
      </div>
    </main>
  );
}

