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

  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-text)]">
        Get in Touch
      </p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-5xl">
        Contact {settings.siteName}
      </h1>

      <div className="article-content mt-8 space-y-6 text-[var(--text)]">
        <p>
          We welcome reader questions, topic requests, factual corrections, and
          advertising or partnership inquiries. Please reach out to the
          appropriate desk below.
        </p>

        <h2>Editorial &amp; Reader Questions</h2>
        <p>
          Spotted an outdated tax limit, calculation error, or want us to cover
          a specific personal finance scenario? Email our editorial desk:
        </p>
        <p>
          <strong>Email:</strong>{' '}
          <a href="mailto:editorial@wealthcompass.local">
            editorial@wealthcompass.local
          </a>
        </p>

        <h2>Advertising &amp; Partnerships</h2>
        <p>
          For sponsorship inquiries, display advertising, or newsletter
          placements in <em>{settings.newsletterTitle}</em>:
        </p>
        <p>
          <strong>Email:</strong>{' '}
          <a href="mailto:partnerships@wealthcompass.local">
            partnerships@wealthcompass.local
          </a>
        </p>

        <h2>Privacy &amp; Data Requests</h2>
        <p>
          For questions regarding cookies, Google AdSense personalization, or
          data privacy requests, please review our{' '}
          <a href="/privacy-policy">Privacy Policy</a> or email{' '}
          <a href="mailto:privacy@wealthcompass.local">
            privacy@wealthcompass.local
          </a>
          .
        </p>
      </div>
    </main>
  );
}

