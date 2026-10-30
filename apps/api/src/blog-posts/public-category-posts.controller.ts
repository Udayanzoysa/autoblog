import { Controller, Get, Param, Query } from '@nestjs/common';
import { CategoriesService } from '../categories/categories.service';
import type { PaginationMeta } from '../common/dto/pagination-query.dto';
import { BlogPostsService } from './blog-posts.service';
import { PublicPostSummaryDto } from './dto/blog-post-response.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';

/**
 * Lives in the posts module because it returns posts; `GET /categories/:slug`
 * itself is served by the categories module.
 */
@Controller('categories')
export class PublicCategoryPostsController {
  constructor(
    private readonly blogPostsService: BlogPostsService,
    private readonly categoriesService: CategoriesService,
  ) {}

  @Get(':slug/posts')
  async findByCategory(
    @Param('slug') slug: string,
    @Query() query: PaginationQueryDto,
  ): Promise<{ data: PublicPostSummaryDto[]; meta: PaginationMeta }> {
    // Surfaces a 404 for an unknown category instead of an empty list.
    await this.categoriesService.findBySlug(slug);

    return this.blogPostsService.findPublicList({
      page: query.page,
      limit: query.limit,
      category: slug,
    });
  }
}
