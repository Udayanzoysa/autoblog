import { PostStatus } from '@prisma/client';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { SLUG_MESSAGE, SLUG_PATTERN } from '../../common/utils/slug';

export class CreateBlogPostDto {
  @IsString()
  @MinLength(3)
  @MaxLength(500)
  title!: string;

  /** Derived from `title` when omitted (FR-POST-006). */
  @IsOptional()
  @IsString()
  @MaxLength(500)
  @Matches(SLUG_PATTERN, { message: SLUG_MESSAGE })
  slug?: string;

  @IsString()
  @MinLength(1)
  @MaxLength(1000)
  excerpt!: string;

  @IsString()
  @MinLength(1)
  content!: string;

  @IsOptional()
  @IsEnum(PostStatus)
  status?: PostStatus;

  /** Optional while drafting; at least one is required to publish (BR-002). */
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsUUID(undefined, { each: true })
  categoryIds?: string[];

  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsUUID()
  featuredImageId?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  metaTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  metaDescription?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  @MaxLength(50, { each: true })
  metaKeywords?: string[];
}
