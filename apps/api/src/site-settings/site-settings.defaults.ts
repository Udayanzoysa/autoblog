import {
  ButtonRadius,
  ButtonStyle,
  ThemeMode,
} from '@prisma/client';

/** Mockup palette — near-black surfaces with lavender accent. */
export const DEFAULT_SITE_SETTINGS = {
  key: 'default',
  siteName: 'WealthCompass',
  tagline:
    'Actionable personal finance advice on budgeting, investing, tax strategy, and building lasting wealth.',
  logoMediaId: null as string | null,
  faviconMediaId: null as string | null,
  ogImageMediaId: null as string | null,
  metaTitle: null as string | null,
  metaDescription: null as string | null,
  metaKeywords: [] as string[],
  themeMode: ThemeMode.DARK,
  accentColor: '#b4b0ff',
  backgroundColor: '#0a0b10',
  surfaceColor: '#12141c',
  textColor: '#f4f4f5',
  mutedTextColor: '#a1a1aa',
  buttonStyle: ButtonStyle.SOLID,
  buttonRadius: ButtonRadius.ROUNDED,
  newsletterTitle: 'The Weekly Ledger',
  newsletterBlurb:
    'Practical weekly insights on smart investing, cash flow optimization, and financial independence.',
  trendingTags: [
    'IndexFunds',
    'EmergencyFund',
    'FIREMovement',
    'TaxStrategy',
    'Budgeting',
  ],
  partnerTitle: 'MintFlow Pro',
  partnerBody: 'Track every dollar, net worth milestone, and investment portfolio in one unified dashboard.',
  partnerCta: 'Start Free Trial',
  partnerUrl: 'https://example.com',
  footerBlurb:
    'Clarity in personal finance. Evidence-based money management and wealth-building strategies for everyday investors.',
  socialLinks: [
    { label: 'GitHub', url: 'https://github.com' },
    { label: 'LinkedIn', url: 'https://linkedin.com' },
  ],
  showNewsletter: true,
  showTrendingTags: true,
  showPartnerCard: true,
  showTrendingPosts: true,
} as const;
