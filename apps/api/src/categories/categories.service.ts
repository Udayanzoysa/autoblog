import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, PostStatus, RedirectEntityType } from '@prisma/client';
import { ErrorCode } from '../common/errors/error-codes';
import { normalizeMetaKeywords } from '../common/utils/meta-keywords';
import { slugify } from '../common/utils/slug';
import { PrismaService } from '../prisma/prisma.service';
import { SlugRedirectsService } from '../slug-redirects/slug-redirects.service';
import { CategoryResponseDto } from './dto/category-response.dto';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

const withPublishedCount = {
  _count: {
    select: { posts: { where: { post: { status: PostStatus.PUBLISHED } } } },
  },
} satisfies Prisma.CategoryInclude;

type CategoryWithCount = Prisma.CategoryGetPayload<{
  include: typeof withPublishedCount;
}>;

@Injectable()
export class CategoriesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly slugRedirects: SlugRedirectsService,
  ) {}

  async findAll(): Promise<CategoryResponseDto[]> {
    const categories = await this.prisma.category.findMany({
      include: withPublishedCount,
      orderBy: { name: 'asc' },
    });
    return categories.map((category) => this.toResponse(category));
  }

  async findBySlug(slug: string): Promise<CategoryResponseDto> {
    const category = await this.prisma.category.findUnique({
      where: { slug },
      include: withPublishedCount,
    });
    if (!category) {
      throw new NotFoundException({
        error: ErrorCode.NOT_FOUND,
        message: 'Category not found',
      });
    }
    return this.toResponse(category);
  }

  async findById(id: string): Promise<CategoryResponseDto> {
    return this.toResponse(await this.getOrThrow(id));
  }

  async create(dto: CreateCategoryDto): Promise<CategoryResponseDto> {
    const slug = this.resolveSlug(dto.slug, dto.name);
    await this.assertSlugAvailable(slug);

    const category = await this.prisma.category.create({
      data: {
        name: dto.name,
        slug,
        description: dto.description,
        metaTitle: dto.metaTitle,
        metaDescription: dto.metaDescription,
        metaKeywords: normalizeMetaKeywords(dto.metaKeywords) ?? [],
      },
      include: withPublishedCount,
    });
    return this.toResponse(category);
  }

  async update(
    id: string,
    dto: UpdateCategoryDto,
  ): Promise<CategoryResponseDto> {
    const existing = await this.getOrThrow(id);

    // Renaming deliberately leaves the slug alone; changing a live URL is an
    // explicit action, not a side effect of fixing a typo in the name.
    if (dto.slug !== undefined && dto.slug !== existing.slug) {
      await this.assertSlugAvailable(dto.slug);
    }

    const keywords = normalizeMetaKeywords(dto.metaKeywords);

    const category = await this.prisma.category.update({
      where: { id },
      data: {
        name: dto.name,
        slug: dto.slug,
        description: dto.description,
        metaTitle: dto.metaTitle,
        metaDescription: dto.metaDescription,
        ...(keywords !== undefined ? { metaKeywords: keywords } : {}),
      },
      include: withPublishedCount,
    });

    if (dto.slug !== undefined && dto.slug !== existing.slug) {
      await this.slugRedirects.recordRename(
        RedirectEntityType.CATEGORY,
        existing.slug,
        dto.slug,
      );
    }

    return this.toResponse(category);
  }

  async remove(id: string): Promise<void> {
    await this.getOrThrow(id);

    // Deleting cascades the join rows, which would strip the only category from
    // a published post and violate BR-002. Drafts are safe to orphan.
    const publishedPosts = await this.prisma.postCategory.count({
      where: { categoryId: id, post: { status: PostStatus.PUBLISHED } },
    });
    if (publishedPosts > 0) {
      throw new ConflictException({
        error: ErrorCode.CATEGORY_IN_USE,
        message: `This category is used by ${publishedPosts} published post(s). Reassign them before deleting.`,
      });
    }

    await this.prisma.category.delete({ where: { id } });
  }

  private async getOrThrow(id: string): Promise<CategoryWithCount> {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: withPublishedCount,
    });
    if (!category) {
      throw new NotFoundException({
        error: ErrorCode.NOT_FOUND,
        message: 'Category not found',
      });
    }
    return category;
  }

  private resolveSlug(provided: string | undefined, name: string): string {
    if (provided) {
      return provided;
    }

    const derived = slugify(name);
    if (!derived) {
      throw new BadRequestException({
        error: ErrorCode.VALIDATION_ERROR,
        message:
          'A slug could not be derived from this name — provide one explicitly',
      });
    }
    return derived;
  }

  private async assertSlugAvailable(slug: string): Promise<void> {
    const conflict = await this.prisma.category.findUnique({ where: { slug } });
    if (conflict) {
      throw new ConflictException({
        error: ErrorCode.SLUG_CONFLICT,
        message: 'A category with this slug already exists',
      });
    }
  }

  private toResponse(category: CategoryWithCount): CategoryResponseDto {
    return {
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      metaTitle: category.metaTitle,
      metaDescription: category.metaDescription,
      metaKeywords: this.asStringArray(category.metaKeywords),
      publishedPostCount: category._count.posts,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    };
  }

  private asStringArray(value: Prisma.JsonValue): string[] {
    if (!Array.isArray(value)) {
      return [];
    }
    return value.filter((item): item is string => typeof item === 'string');
  }
}
