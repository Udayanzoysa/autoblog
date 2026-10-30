import { Controller, Get, Param, Query } from '@nestjs/common';
import type { PaginationMeta } from '../common/dto/pagination-query.dto';
import { BlogPostsService } from './blog-posts.service';
import {
  PublicPostDetailDto,
  PublicPostSummaryDto,
} from './dto/blog-post-response.dto';
import { PublicPostsQueryDto } from './dto/list-posts-query.dto';

@Controller('posts')
export class PublicBlogPostsController {
  constructor(private readonly blogPostsService: BlogPostsService) {}

  @Get()
  findAll(@Query() query: PublicPostsQueryDto): Promise<{
    data: PublicPostSummaryDto[];
    meta: PaginationMeta;
  }> {
    return this.blogPostsService.findPublicList(query);
  }

  @Get(':slug')
  async findBySlug(
    @Param('slug') slug: string,
  ): Promise<{ data: PublicPostDetailDto }> {
    return { data: await this.blogPostsService.findPublicBySlug(slug) };
  }
}
