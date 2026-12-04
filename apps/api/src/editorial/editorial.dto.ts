import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsEmail,
  IsISO8601,
  IsInt,
  IsString,
  IsUrl,
  IsUUID,
  Length,
  Matches,
  Min,
  ValidateNested,
} from 'class-validator';
import { SLUG_PATTERN } from '../common/utils/slug';

class EditorialSourceDto {
  @IsUrl({ protocols: ['https'], require_protocol: true, disallow_auth: true })
  @Length(1, 2048)
  url!: string;

  @IsString()
  @Length(1, 300)
  title!: string;
}

class ArticleFieldsDto {
  @IsString()
  @Length(5, 160)
  title!: string;

  @IsString()
  @Length(3, 160)
  @Matches(SLUG_PATTERN)
  slug!: string;

  @IsString()
  @Length(20, 500)
  excerpt!: string;

  @IsString()
  @Length(200, 60_000)
  content!: string;

  @IsString()
  @Length(5, 100)
  metaTitle!: string;

  @IsString()
  @Length(20, 200)
  metaDescription!: string;
}

export class SubmitDraftDto extends ArticleFieldsDto {
  @IsString()
  @Length(1, 255)
  @Matches(/^[\w.:-]+$/)
  externalId!: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(4)
  @ArrayUnique()
  @IsUUID(undefined, { each: true })
  categoryIds!: string[];

  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(12)
  @ArrayUnique((source: EditorialSourceDto | null) => source?.url)
  @ValidateNested({ each: true })
  @Type(() => EditorialSourceDto)
  sources!: EditorialSourceDto[];
}

export class EditDraftDto extends ArticleFieldsDto {
  @IsInt()
  @Min(1)
  revision!: number;
}

export class ApproveDraftDto {
  @IsInt()
  @Min(1)
  revision!: number;

  @IsISO8601({ strict: true })
  @Matches(/(?:Z|[+-]\d{2}:\d{2})$/)
  scheduledAt!: string;
}

export class RecordDeliveryDto {
  @IsUUID()
  draftId!: string;

  @IsInt()
  @Min(1)
  revision!: number;

  @IsEmail()
  @Length(1, 255)
  recipient!: string;

  @IsString()
  @Length(1, 255)
  @Matches(/^[\w-]+$/)
  threadId!: string;

  @IsString()
  @Length(1, 255)
  @Matches(/^[\w-]+$/)
  messageId!: string;
}

export class ImageReplyDto {
  @IsString()
  @Length(1, 255)
  @Matches(/^[\w-]+$/)
  threadId!: string;

  @IsEmail()
  @Length(1, 255)
  from!: string;

  @IsString()
  @Length(1, 255)
  @Matches(/^[\w-]+$/)
  messageId!: string;

  @IsString()
  @Length(1, 255)
  fileName!: string;

  @IsString()
  @Length(1, 6_990_508)
  @Matches(/^[\w+/-]+={0,2}$/)
  imageBase64!: string;
}
