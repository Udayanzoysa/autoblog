import { PostStatus } from '@prisma/client';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

export class PublicPostsQueryDto extends PaginationQueryDto {
  /** Category slug. */
  @IsOptional()
  @IsString()
  @MaxLength(255)
  category?: string;
}

export class AdminPostsQueryDto extends PublicPostsQueryDto {
  @IsOptional()
  @IsEnum(PostStatus)
  status?: PostStatus;

  /** Matches title and excerpt, case-insensitive. */
  @IsOptional()
  @IsString()
  @MaxLength(200)
  search?: string;
}
