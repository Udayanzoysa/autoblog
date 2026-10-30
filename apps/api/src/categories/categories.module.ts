import { Module } from '@nestjs/common';
import { SlugRedirectsModule } from '../slug-redirects/slug-redirects.module';
import { CategoriesController } from './categories.controller';
import { CategoriesService } from './categories.service';
import { PublicCategoriesController } from './public-categories.controller';

@Module({
  imports: [SlugRedirectsModule],
  controllers: [CategoriesController, PublicCategoriesController],
  providers: [CategoriesService],
  exports: [CategoriesService],
})
export class CategoriesModule {}
