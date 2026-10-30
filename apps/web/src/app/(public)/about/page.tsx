import type { Metadata } from 'next';
import { getSettings } from '@/lib/content-api';
import { buildPageMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return buildPageMetadata({
    title: 'About Us & Editorial Policy',
    description: `Learn about ${settings.siteName}, our editorial standards, evidence-based personal finance methodology, and financial educational mission.`,
    path: '/about',
    siteName: settings.siteName,
  });
}

export default async function AboutPage() {
  const settings = await getSettings();

  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-text)]">
        About &amp; Editorial Standards
      </p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-5xl">
        About {settings.siteName}
      </h1>

      <div className="article-content mt-8 space-y-6 text-[var(--text)]">
        <p>
          <strong>{settings.siteName}</strong> is an independent personal finance
          publication dedicated to helping everyday earners, savers, and
          long-term investors make clear, evidence-based decisions with their
          money.
        </p>

        <h2>Our Mission</h2>
        <p>
          Personal finance is often clouded by jargon, high-fee product pitches,
          and speculative hype. Our mission is to strip away complexity and
          deliver practical frameworks for cash-flow management, low-cost index
          investing, tax optimization, debt elimination, and financial
          independence.
        </p>

        <h2>Editorial Integrity &amp; Fact-Checking Policy</h2>
        <ul>
          <li>
            <strong>Evidence-Based Research:</strong> Our guides rely on primary
            sources, including IRS publications, Federal Reserve economic data,
            academic financial research, and SPIVA benchmark scorecards.
          </li>
          <li>
            <strong>Editorial Independence:</strong> Our editorial content is
            written independently of any advertising or partner relationships.
            Sponsored placements or partner tools are clearly labeled.
          </li>
          <li>
            <strong>Regular Updates:</strong> Tax brackets, contribution limits
            (401(k), IRA, HSA), and interest rate environments change annually.
            We periodically review and update articles to reflect current rules.
          </li>
        </ul>

        <h2>Financial Disclaimer (Not Individualized Advice)</h2>
        <blockquote>
          <p>
            All content published on {settings.siteName} is for informational
            and educational purposes only and does not constitute personalized
            financial, investment, tax, or legal advice. Always consult a
            certified financial planner (CFP®), certified public accountant
            (CPA), or qualified fiduciary advisor before making major financial
            decisions.
          </p>
        </blockquote>
      </div>
    </main>
  );
}

