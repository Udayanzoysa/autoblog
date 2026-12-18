import { ButtonRadius, ButtonStyle, ThemeMode } from '@prisma/client';

export interface SocialLinkDto {
  label: string;
  url: string;
}

export class SiteSettingsResponseDto {
  id!: string;
  siteName!: string;
  tagline!: string;
  logoUrl!: string | null;
  faviconUrl!: string | null;
  ogImageUrl!: string | null;
  logoMediaId!: string | null;
  faviconMediaId!: string | null;
  ogImageMediaId!: string | null;
  metaTitle!: string | null;
  metaDescription!: string | null;
  metaKeywords!: string[];
  themeMode!: ThemeMode;
  accentColor!: string;
  backgroundColor!: string;
  surfaceColor!: string;
  textColor!: string;
  mutedTextColor!: string;
  buttonStyle!: ButtonStyle;
  buttonRadius!: ButtonRadius;
  newsletterTitle!: string;
  newsletterBlurb!: string;
  trendingTags!: string[];
  partnerTitle!: string;
  partnerBody!: string;
  partnerCta!: string;
  partnerUrl!: string;
  footerBlurb!: string;
  socialLinks!: SocialLinkDto[];
  showNewsletter!: boolean;
  showTrendingTags!: boolean;
  showPartnerCard!: boolean;
  showTrendingPosts!: boolean;
  restrictSouthAsia!: boolean;
  updatedAt!: Date;
}
