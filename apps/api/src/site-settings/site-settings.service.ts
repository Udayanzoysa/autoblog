import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma, SiteSettings } from '@prisma/client';
import { ErrorCode } from '../common/errors/error-codes';
import { normalizeMetaKeywords } from '../common/utils/meta-keywords';
import { PrismaService } from '../prisma/prisma.service';
import { DEFAULT_SITE_SETTINGS } from './site-settings.defaults';
import {
  SiteSettingsResponseDto,
  type SocialLinkDto,
} from './dto/site-settings-response.dto';
import { UpdateSiteSettingsDto } from './dto/update-site-settings.dto';

const SETTINGS_KEY = 'default';

type SettingsWithMedia = SiteSettings & {
  logoMedia: { url: string } | null;
  faviconMedia: { url: string } | null;
  ogImageMedia: { url: string } | null;
};

const mediaInclude = {
  logoMedia: true,
  faviconMedia: true,
  ogImageMedia: true,
} as const;

@Injectable()
export class SiteSettingsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Ensures the singleton row exists (idempotent for fresh DBs). */
  async ensureDefaults(): Promise<SiteSettingsResponseDto> {
    const existing = await this.prisma.siteSettings.findUnique({
      where: { key: SETTINGS_KEY },
      include: mediaInclude,
    });
    if (existing) {
      return this.toResponse(existing);
    }

    const created = await this.prisma.siteSettings.create({
      data: {
        ...DEFAULT_SITE_SETTINGS,
        trendingTags: [...DEFAULT_SITE_SETTINGS.trendingTags],
        socialLinks: [...DEFAULT_SITE_SETTINGS.socialLinks],
        metaKeywords: [...DEFAULT_SITE_SETTINGS.metaKeywords],
      },
      include: mediaInclude,
    });
    return this.toResponse(created);
  }

  async getPublic(): Promise<SiteSettingsResponseDto> {
    return this.ensureDefaults();
  }

  async update(dto: UpdateSiteSettingsDto): Promise<SiteSettingsResponseDto> {
    await this.ensureDefaults();
    await this.assertMediaExists(dto.logoMediaId);
    await this.assertMediaExists(dto.faviconMediaId);
    await this.assertMediaExists(dto.ogImageMediaId);

    const data: Prisma.SiteSettingsUpdateInput = {};

    if (dto.siteName !== undefined) data.siteName = dto.siteName;
    if (dto.tagline !== undefined) data.tagline = dto.tagline;
    if (dto.themeMode !== undefined) data.themeMode = dto.themeMode;
    if (dto.accentColor !== undefined) data.accentColor = dto.accentColor;
    if (dto.backgroundColor !== undefined)
      data.backgroundColor = dto.backgroundColor;
    if (dto.surfaceColor !== undefined) data.surfaceColor = dto.surfaceColor;
    if (dto.textColor !== undefined) data.textColor = dto.textColor;
    if (dto.mutedTextColor !== undefined)
      data.mutedTextColor = dto.mutedTextColor;
    if (dto.buttonStyle !== undefined) data.buttonStyle = dto.buttonStyle;
    if (dto.buttonRadius !== undefined) data.buttonRadius = dto.buttonRadius;
    if (dto.newsletterTitle !== undefined)
      data.newsletterTitle = dto.newsletterTitle;
    if (dto.newsletterBlurb !== undefined)
      data.newsletterBlurb = dto.newsletterBlurb;
    if (dto.trendingTags !== undefined) data.trendingTags = dto.trendingTags;
    if (dto.partnerTitle !== undefined) data.partnerTitle = dto.partnerTitle;
    if (dto.partnerBody !== undefined) data.partnerBody = dto.partnerBody;
    if (dto.partnerCta !== undefined) data.partnerCta = dto.partnerCta;
    if (dto.partnerUrl !== undefined) data.partnerUrl = dto.partnerUrl;
    if (dto.footerBlurb !== undefined) data.footerBlurb = dto.footerBlurb;
    if (dto.socialLinks !== undefined) {
      data.socialLinks = dto.socialLinks as unknown as Prisma.InputJsonValue;
    }
    if (dto.showNewsletter !== undefined)
      data.showNewsletter = dto.showNewsletter;
    if (dto.showTrendingTags !== undefined)
      data.showTrendingTags = dto.showTrendingTags;
    if (dto.showPartnerCard !== undefined)
      data.showPartnerCard = dto.showPartnerCard;
    if (dto.showTrendingPosts !== undefined)
      data.showTrendingPosts = dto.showTrendingPosts;
    if (dto.restrictSouthAsia !== undefined)
      data.restrictSouthAsia = dto.restrictSouthAsia;

    if (dto.metaTitle !== undefined) data.metaTitle = dto.metaTitle;
    if (dto.metaDescription !== undefined)
      data.metaDescription = dto.metaDescription;
    if (dto.metaKeywords !== undefined) {
      data.metaKeywords = normalizeMetaKeywords(dto.metaKeywords) ?? [];
    }

    if (dto.logoMediaId !== undefined) {
      data.logoMedia =
        dto.logoMediaId === null
          ? { disconnect: true }
          : { connect: { id: dto.logoMediaId } };
    }
    if (dto.faviconMediaId !== undefined) {
      data.faviconMedia =
        dto.faviconMediaId === null
          ? { disconnect: true }
          : { connect: { id: dto.faviconMediaId } };
    }
    if (dto.ogImageMediaId !== undefined) {
      data.ogImageMedia =
        dto.ogImageMediaId === null
          ? { disconnect: true }
          : { connect: { id: dto.ogImageMediaId } };
    }

    const updated = await this.prisma.siteSettings.update({
      where: { key: SETTINGS_KEY },
      data,
      include: mediaInclude,
    });

    return this.toResponse(updated);
  }

  private async assertMediaExists(id?: string | null): Promise<void> {
    if (!id) {
      return;
    }
    const media = await this.prisma.mediaAsset.findUnique({ where: { id } });
    if (!media) {
      throw new BadRequestException({
        error: ErrorCode.VALIDATION_ERROR,
        message: 'Referenced media asset does not exist',
      });
    }
  }

  private toResponse(row: SettingsWithMedia): SiteSettingsResponseDto {
    return {
      id: row.id,
      siteName: row.siteName,
      tagline: row.tagline,
      logoUrl: row.logoMedia?.url ?? null,
      faviconUrl: row.faviconMedia?.url ?? null,
      ogImageUrl: row.ogImageMedia?.url ?? null,
      logoMediaId: row.logoMediaId,
      faviconMediaId: row.faviconMediaId,
      ogImageMediaId: row.ogImageMediaId,
      metaTitle: row.metaTitle,
      metaDescription: row.metaDescription,
      metaKeywords: this.asStringArray(row.metaKeywords),
      themeMode: row.themeMode,
      accentColor: row.accentColor,
      backgroundColor: row.backgroundColor,
      surfaceColor: row.surfaceColor,
      textColor: row.textColor,
      mutedTextColor: row.mutedTextColor,
      buttonStyle: row.buttonStyle,
      buttonRadius: row.buttonRadius,
      newsletterTitle: row.newsletterTitle,
      newsletterBlurb: row.newsletterBlurb,
      trendingTags: this.asStringArray(row.trendingTags),
      partnerTitle: row.partnerTitle,
      partnerBody: row.partnerBody,
      partnerCta: row.partnerCta,
      partnerUrl: row.partnerUrl,
      footerBlurb: row.footerBlurb,
      socialLinks: this.asSocialLinks(row.socialLinks),
      showNewsletter: row.showNewsletter,
      showTrendingTags: row.showTrendingTags,
      showPartnerCard: row.showPartnerCard,
      showTrendingPosts: row.showTrendingPosts,
      restrictSouthAsia: row.restrictSouthAsia,
      updatedAt: row.updatedAt,
    };
  }

  private asStringArray(value: Prisma.JsonValue): string[] {
    if (!Array.isArray(value)) {
      return [];
    }
    return value.filter((item): item is string => typeof item === 'string');
  }

  private asSocialLinks(value: Prisma.JsonValue): SocialLinkDto[] {
    if (!Array.isArray(value)) {
      return [];
    }

    const links: SocialLinkDto[] = [];
    for (const item of value) {
      if (
        typeof item === 'object' &&
        item !== null &&
        !Array.isArray(item) &&
        typeof item.label === 'string' &&
        typeof item.url === 'string'
      ) {
        links.push({ label: item.label, url: item.url });
      }
    }
    return links;
  }
}
