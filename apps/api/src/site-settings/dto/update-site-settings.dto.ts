import { ButtonRadius, ButtonStyle, ThemeMode } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

const HEX_COLOR = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

class SocialLinkDto {
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  label!: string;

  @IsUrl({ require_protocol: true })
  @MaxLength(1000)
  url!: string;
}

export class UpdateSiteSettingsDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  siteName?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  tagline?: string;

  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsUUID()
  logoMediaId?: string | null;

  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsUUID()
  faviconMediaId?: string | null;

  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsUUID()
  ogImageMediaId?: string | null;

  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsString()
  @MaxLength(255)
  metaTitle?: string | null;

  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsString()
  @MaxLength(500)
  metaDescription?: string | null;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  @MaxLength(50, { each: true })
  metaKeywords?: string[];

  @IsOptional()
  @IsEnum(ThemeMode)
  themeMode?: ThemeMode;

  @IsOptional()
  @IsString()
  @Matches(HEX_COLOR, { message: 'accentColor must be a hex color' })
  accentColor?: string;

  @IsOptional()
  @IsString()
  @Matches(HEX_COLOR, { message: 'backgroundColor must be a hex color' })
  backgroundColor?: string;

  @IsOptional()
  @IsString()
  @Matches(HEX_COLOR, { message: 'surfaceColor must be a hex color' })
  surfaceColor?: string;

  @IsOptional()
  @IsString()
  @Matches(HEX_COLOR, { message: 'textColor must be a hex color' })
  textColor?: string;

  @IsOptional()
  @IsString()
  @Matches(HEX_COLOR, { message: 'mutedTextColor must be a hex color' })
  mutedTextColor?: string;

  @IsOptional()
  @IsEnum(ButtonStyle)
  buttonStyle?: ButtonStyle;

  @IsOptional()
  @IsEnum(ButtonRadius)
  buttonRadius?: ButtonRadius;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  newsletterTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  newsletterBlurb?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @MaxLength(50, { each: true })
  trendingTags?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(255)
  partnerTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  partnerBody?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  partnerCta?: string;

  @IsOptional()
  @IsUrl({ require_protocol: true })
  @MaxLength(1000)
  partnerUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  footerBlurb?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => SocialLinkDto)
  socialLinks?: SocialLinkDto[];

  @IsOptional()
  @IsBoolean()
  showNewsletter?: boolean;

  @IsOptional()
  @IsBoolean()
  showTrendingTags?: boolean;

  @IsOptional()
  @IsBoolean()
  showPartnerCard?: boolean;

  @IsOptional()
  @IsBoolean()
  showTrendingPosts?: boolean;

  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  restrictSouthAsia?: boolean;
}
