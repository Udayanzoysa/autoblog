import type { Metadata } from 'next';
import { getSettings } from '@/lib/content-api';
import { buildPageMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return buildPageMetadata({
    title: 'Privacy Policy',
    description: `How ${settings.siteName} handles visitor information, advertising and privacy choices.`,
    path: '/privacy-policy',
    siteName: settings.siteName,
  });
}

export default async function PrivacyPolicyPage() {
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
        Privacy Policy
      </h1>

      <div className="article-content mt-8 space-y-6 text-[var(--text)]">
        <p>
          <strong>Effective Date:</strong> January 1, 2026
        </p>
        <p>
          At <strong>{settings.siteName}</strong>, accessible from our website,
          protecting the privacy of our visitors is one of our core priorities.
          This Privacy Policy document outlines the types of information that
          are collected and recorded by {settings.siteName} and how we use it.
        </p>

        <h2>1. Information We Collect</h2>
        <ul>
          <li>
            <strong>Voluntary Information:</strong> When you subscribe to our
            newsletter or contact us directly, we may collect your email address
            and name.
          </li>
          <li>
            <strong>Log Files &amp; Device Data:</strong> Like most standard web
            servers, we collect non-identifying log data including IP addresses,
            browser type, Internet Service Provider (ISP), date/time stamps, and
            referring/exit pages to analyze trends and administer the site.
          </li>
        </ul>

        <h2>2. Google AdSense</h2>
        <p>
          We may use third-party advertising companies, including{' '}
          <strong>Google AdSense</strong>, to serve ads when you visit our
          website:
        </p>
        <ul>
          <li>
            When advertising is enabled, Google and its advertising partners
            may use cookies and related technologies to deliver and measure
            ads, and to personalize ads where the applicable permissions allow.
          </li>
          <li>
            For site-specific choices, use the consent message or the privacy
            and cookie settings link shown by Google where available.
          </li>
          <li>
            Users may opt out of personalized advertising by visiting{' '}
            <a
              href="https://www.google.com/settings/ads"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google Ads Settings
            </a>{' '}
            or by visiting{' '}
            <a
              href="https://www.aboutads.info"
              target="_blank"
              rel="noopener noreferrer"
            >
              www.aboutads.info
            </a>
            .
          </li>
        </ul>

        <h2>3. Cookies and browser storage</h2>
        <p>
          We store the light or dark display choice in your browser&apos;s local
          storage. See our <a href="/cookie-policy">Cookie Policy</a> for details
          about browser storage, advertising and changing your choices.
        </p>

        <h2>4. GDPR &amp; CCPA Privacy Rights</h2>
        <p>
          Depending on your jurisdiction, you have the right to request access
          to, correction of, or deletion of your personal data, as well as the
          right to opt out of the sale or sharing of personal information. To
          exercise any of these rights, please contact us via our{' '}
          <a href="/contact">Contact Page</a>.
        </p>
      </div>
    </main>
  );
}

