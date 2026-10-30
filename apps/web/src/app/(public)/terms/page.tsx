import type { Metadata } from 'next';
import { getSettings } from '@/lib/content-api';
import { buildPageMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return buildPageMetadata({
    title: 'Terms of Service & Financial Disclaimer',
    description: `Terms of Use, intellectual property policy, and financial educational disclaimer for readers of ${settings.siteName}.`,
    path: '/terms',
    siteName: settings.siteName,
  });
}

export default async function TermsPage() {
  const settings = await getSettings();

  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-text)]">
        Legal &amp; Compliance
      </p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-5xl">
        Terms of Service &amp; Financial Disclaimer
      </h1>

      <div className="article-content mt-8 space-y-6 text-[var(--text)]">
        <p>
          By accessing and using <strong>{settings.siteName}</strong>, you
          accept and agree to be bound by the terms and provisions of this
          agreement.
        </p>

        <h2>1. Educational &amp; Informational Purposes Only (No Fiduciary Relationship)</h2>
        <p>
          All articles, calculators, examples, and commentary provided on{' '}
          {settings.siteName} are strictly for general educational and
          informational purposes. Nothing on this website constitutes
          professional financial, investment, legal, or tax advice, nor does
          reading this website create a fiduciary or advisor-client relationship.
        </p>

        <h2>2. Investment &amp; Market Risk</h2>
        <p>
          Investing in equities, bonds, real estate, or other financial
          instruments involves risk of loss, including loss of principal. Past
          performance of any index, asset class, or strategy discussed on this
          site is never a guarantee of future results. Always verify current
          IRS tax rules and consult a licensed professional before acting on
          financial information.
        </p>

        <h2>3. Intellectual Property</h2>
        <p>
          Unless otherwise stated, {settings.siteName} and/or its licensors own
          the intellectual property rights for all original articles and
          material on this website. You may quote brief excerpts with clear
          attribution and a direct link back to the original article.
        </p>

        <h2>4. External Links &amp; Partner Disclosures</h2>
        <p>
          Our articles may link to external reference sites or partner financial
          tools. We do not control and are not responsible for the content,
          privacy policies, or practices of any third-party websites.
        </p>
      </div>
    </main>
  );
}

