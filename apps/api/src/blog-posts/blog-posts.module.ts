import { Module } from '@nestjs/common';
import { AuditLogModule } from '../audit-logs/audit-log.module';
import { CategoriesModule } from '../categories/categories.module';
import { SlugRedirectsModule } from '../slug-redirects/slug-redirects.module';
import { BlogPostsController } from './blog-posts.controller';
import { BlogPostsService } from './blog-posts.service';
import { PublicBlogPostsController } from './public-blog-posts.controller';
import { PublicCategoryPostsController } from './public-category-posts.controller';

@Module({
  imports: [AuditLogModule, CategoriesModule, SlugRedirectsModule],
  controllers: [
    BlogPostsController,
    PublicBlogPostsController,
    PublicCategoryPostsController,
  ],
  providers: [BlogPostsService],
  exports: [BlogPostsService],
})
export class BlogPostsModule {}
