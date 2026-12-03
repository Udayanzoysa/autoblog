import {
  ButtonRadius,
  ButtonStyle,
  ThemeMode,
} from '@prisma/client';

export const DEFAULT_SITE_SETTINGS = {
  key: 'default',
  siteName: 'WalletBriefly',
  tagline: 'Clear money guides for everyday decisions.',
  logoMediaId: null as string | null,
  faviconMediaId: null as string | null,
  ogImageMediaId: null as string | null,
  metaTitle: null as string | null,
  metaDescription: null as string | null,
  metaKeywords: [] as string[],
  themeMode: ThemeMode.DARK,
  accentColor: '#72DDB8',
  backgroundColor: '#0B1714',
  surfaceColor: '#132620',
  textColor: '#EFF8F4',
  mutedTextColor: '#A9BEB5',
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
    'WalletBriefly publishes practical guides to budgeting, saving, investing, and managing your money.',
  socialLinks: [
    { label: 'GitHub', url: 'https://github.com' },
    { label: 'LinkedIn', url: 'https://linkedin.com' },
  ],
  showNewsletter: true,
  showTrendingTags: true,
  showPartnerCard: true,
  showTrendingPosts: true,
} as const;
