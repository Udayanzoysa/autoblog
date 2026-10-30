import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/types/authenticated-user';
import type { PaginationMeta } from '../common/dto/pagination-query.dto';
import { BlogPostsService } from './blog-posts.service';
import { AdminPostResponseDto } from './dto/blog-post-response.dto';
import { CreateBlogPostDto } from './dto/create-blog-post.dto';
import { AdminPostsQueryDto } from './dto/list-posts-query.dto';
import { UpdateBlogPostDto } from './dto/update-blog-post.dto';

@Controller('admin/posts')
@UseGuards(JwtAuthGuard)
export class BlogPostsController {
  constructor(private readonly blogPostsService: BlogPostsService) {}

  @Get()
  findAll(@Query() query: AdminPostsQueryDto): Promise<{
    data: AdminPostResponseDto[];
    meta: PaginationMeta;
  }> {
    return this.blogPostsService.findAdminList(query);
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ data: AdminPostResponseDto }> {
    return { data: await this.blogPostsService.findAdminById(id) };
  }

  @Post()
  async create(
    @Body() dto: CreateBlogPostDto,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<{ data: AdminPostResponseDto }> {
    return { data: await this.blogPostsService.create(dto, user.id) };
  }

  @Put(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateBlogPostDto,
  ): Promise<{ data: AdminPostResponseDto }> {
    return { data: await this.blogPostsService.update(id, dto) };
  }

  @Patch(':id/publish')
  async publish(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<{ data: AdminPostResponseDto }> {
    return { data: await this.blogPostsService.publish(id, user.id) };
  }

  @Patch(':id/unpublish')
  async unpublish(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ data: AdminPostResponseDto }> {
    return { data: await this.blogPostsService.unpublish(id) };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<void> {
    await this.blogPostsService.remove(id, user.id);
  }
}
