import { RedirectEntityType } from '@prisma/client';
import { IsEnum, IsString, Matches, MaxLength } from 'class-validator';
import { SLUG_MESSAGE, SLUG_PATTERN } from '../../common/utils/slug';

export class ResolveRedirectQueryDto {
  @IsEnum(RedirectEntityType)
  entityType!: RedirectEntityType;

  @IsString()
  @MaxLength(500)
  @Matches(SLUG_PATTERN, { message: SLUG_MESSAGE })
  slug!: string;
}
