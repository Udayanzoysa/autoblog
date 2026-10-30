import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

export class ListMediaQueryDto extends PaginationQueryDto {
  /** `image` = JPEG/PNG/WebP/GIF; `document` = PDF; omit for all. */
  @IsOptional()
  @IsIn(['image', 'document'])
  type?: 'image' | 'document';

  @IsOptional()
  @IsString()
  @MaxLength(200)
  search?: string;
}
