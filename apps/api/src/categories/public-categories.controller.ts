import { Controller, Get, Param } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { CategoryResponseDto } from './dto/category-response.dto';

@Controller('categories')
export class PublicCategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  async findAll(): Promise<{ data: CategoryResponseDto[] }> {
    return { data: await this.categoriesService.findAll() };
  }

  @Get(':slug')
  async findBySlug(
    @Param('slug') slug: string,
  ): Promise<{ data: CategoryResponseDto }> {
    return { data: await this.categoriesService.findBySlug(slug) };
  }
}
