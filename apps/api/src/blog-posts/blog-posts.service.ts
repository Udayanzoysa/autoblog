import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, PostSource, PostStatus, RedirectEntityType } from '@prisma/client';
import { AuditAction, AuditLogService } from '../audit-logs/audit-log.service';
import {
  buildMeta,
  type PaginationMeta,
} from '../common/dto/pagination-query.dto';
import { ErrorCode } from '../common/errors/error-codes';
import { normalizeMetaKeywords } from '../common/utils/meta-keywords';
import {
  sanitizeRichText,
  stripTags,
} from '../common/utils/sanitize-content';
import { slugify } from '../common/utils/slug';
import { PrismaService } from '../prisma/prisma.service';
import { SlugRedirectsService } from '../slug-redirects/slug-redirects.service';
import {
  AdminPostResponseDto,
  PublicPostDetailDto,
  PublicPostSummaryDto,
} from './dto/blog-post-response.dto';
import { CreateBlogPostDto } from './dto/create-blog-post.dto';
import {
  AdminPostsQueryDto,
  PublicPostsQueryDto,
} from './dto/list-posts-query.dto';
import { UpdateBlogPostDto } from './dto/update-blog-post.dto';

const postInclude = {
  author: { select: { id: true, name: true } },
  featuredImage: { select: { url: true } },
  editorialDraft: { select: { id: true } },
  categories: { include: { category: true } },
} satisfies Prisma.BlogPostInclude;

type PostWithRelations = Prisma.BlogPostGetPayload<{
  include: typeof postInclude;
}>;

const SLUG_MAX_LENGTH = 500;
const DEFAULT_ARTICLE_AUTHOR = {
  name: 'Nadeesh De Zoysa',
  jobTitle: 'Senior Account',
  employer: {
    name: 'Techwing Cloud',
    description: 'Software solutions company',
  },
};
const ADMIN_PLACEHOLDER_BYLINES = new Set(['supe admin', 'super admin']);

@Injectable()
export class BlogPostsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLog: AuditLogService,
    private readonly slugRedirects: SlugRedirectsService,
  ) {}

  // ---------------------------------------------------------------- public

  async findPublicList(query: PublicPostsQueryDto): Promise<{
    data: PublicPostSummaryDto[];
    meta: PaginationMeta;
  }> {
    const where = this.publicWhere(query.category);
    const [total, posts] = await this.prisma.$transaction([
      this.prisma.blogPost.count({ where }),
      this.prisma.blogPost.findMany({
        where,
        include: postInclude,
        orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
    ]);

    return {
      data: posts.map((post) => this.toPublicSummary(post)),
      meta: buildMeta(total, query.page, query.limit),
    };
  }

  async findPublicBySlug(slug: string): Promise<PublicPostDetailDto> {
    const post = await this.prisma.blogPost.findFirst({
      where: { slug, status: PostStatus.PUBLISHED },
      include: postInclude,
    });
    // Drafts return 404 rather than 403 so their existence stays private (BR-001).
    if (!post) {
      throw new NotFoundException({
        error: ErrorCode.NOT_FOUND,
        message: 'Post not found',
      });
    }
    return this.toPublicDetail(post);
  }

  // ----------------------------------------------------------------- admin

  async findAdminList(query: AdminPostsQueryDto): Promise<{
    data: AdminPostResponseDto[];
    meta: PaginationMeta;
  }> {
    const where: Prisma.BlogPostWhereInput = {
      status: query.status,
      categories: query.category
        ? { some: { category: { slug: query.category } } }
        : undefined,
      OR: query.search
        ? [
            { title: { contains: query.search, mode: 'insensitive' } },
            { excerpt: { contains: query.search, mode: 'insensitive' } },
          ]
        : undefined,
    };

    const [total, posts] = await this.prisma.$transaction([
      this.prisma.blogPost.count({ where }),
      this.prisma.blogPost.findMany({
        where,
        include: postInclude,
        orderBy: { updatedAt: 'desc' },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
    ]);

    return {
      data: posts.map((post) => this.toAdminResponse(post)),
      meta: buildMeta(total, query.page, query.limit),
    };
  }

  async findAdminById(id: string): Promise<AdminPostResponseDto> {
    return this.toAdminResponse(await this.getOrThrow(id));
  }

  async create(
    dto: CreateBlogPostDto,
    authorId: string,
  ): Promise<AdminPostResponseDto> {
    const status = dto.status ?? PostStatus.DRAFT;
    const categoryIds = dto.categoryIds ?? [];

    if (status === PostStatus.PUBLISHED) {
      this.assertHasCategory(categoryIds.length);
    }
    await this.assertCategoriesExist(categoryIds);
    await this.assertFeaturedImageExists(dto.featuredImageId);

    const slug = this.resolveSlug(dto.slug, dto.title);
    await this.assertSlugAvailable(slug);

    const post = await this.prisma.blogPost.create({
      data: {
        title: dto.title,
        slug,
        excerpt: stripTags(dto.excerpt),
        content: sanitizeRichText(dto.content),
        status,
        source: PostSource.MANUAL,
        authorId,
        featuredImageId: dto.featuredImageId,
        metaTitle: dto.metaTitle,
        metaDescription: dto.metaDescription,
        metaKeywords: normalizeMetaKeywords(dto.metaKeywords) ?? [],
        publishedAt: status === PostStatus.PUBLISHED ? new Date() : null,
        categories: {
          create: categoryIds.map((categoryId) => ({ categoryId })),
        },
      },
      include: postInclude,
    });

    await this.auditLog.record({
      action: AuditAction.POST_CREATED,
      entity: 'BlogPost',
      entityId: post.id,
      userId: authorId,
      metadata: { title: post.title, status: post.status },
    });

    return this.toAdminResponse(post);
  }

  async update(
    id: string,
    dto: UpdateBlogPostDto,
  ): Promise<AdminPostResponseDto> {
    const existing = await this.getOrThrow(id);

    const nextStatus = dto.status ?? existing.status;
    const nextCategoryCount =
      dto.categoryIds?.length ?? existing.categories.length;

    if (nextStatus === PostStatus.PUBLISHED) {
      this.assertHasCategory(nextCategoryCount);
    }
    if (dto.categoryIds) {
      await this.assertCategoriesExist(dto.categoryIds);
    }
    await this.assertFeaturedImageExists(dto.featuredImageId);

    if (dto.slug !== undefined && dto.slug !== existing.slug) {
      await this.assertSlugAvailable(dto.slug);
    }

    const keywords = normalizeMetaKeywords(dto.metaKeywords);

    const post = await this.prisma.blogPost.update({
      where: { id },
      data: {
        title: dto.title,
        slug: dto.slug,
        excerpt: dto.excerpt === undefined ? undefined : stripTags(dto.excerpt),
        content:
          dto.content === undefined ? undefined : sanitizeRichText(dto.content),
        status: dto.status,
        featuredImageId: dto.featuredImageId,
        metaTitle: dto.metaTitle,
        metaDescription: dto.metaDescription,
        ...(keywords !== undefined ? { metaKeywords: keywords } : {}),
        publishedAt: this.resolvePublishedAt(
          nextStatus,
          existing.publishedAt,
        ),
        categories: dto.categoryIds
          ? {
              deleteMany: {},
              create: dto.categoryIds.map((categoryId) => ({ categoryId })),
            }
          : undefined,
      },
      include: postInclude,
    });

    if (dto.slug !== undefined && dto.slug !== existing.slug) {
      await this.slugRedirects.recordRename(
        RedirectEntityType.POST,
        existing.slug,
        dto.slug,
      );
    }

    return this.toAdminResponse(post);
  }

  async publish(id: string, requesterId: string): Promise<AdminPostResponseDto> {
    const existing = await this.getOrThrow(id);
    this.assertHasCategory(existing.categories.length);

    const post = await this.prisma.blogPost.update({
      where: { id },
      data: {
        status: PostStatus.PUBLISHED,
        // Preserved on re-publish so the original publication date survives.
        publishedAt: existing.publishedAt ?? new Date(),
      },
      include: postInclude,
    });

    await this.auditLog.record({
      action: AuditAction.POST_PUBLISHED,
      entity: 'BlogPost',
      entityId: post.id,
      userId: requesterId,
      metadata: { title: post.title },
    });

    return this.toAdminResponse(post);
  }

  async unpublish(id: string): Promise<AdminPostResponseDto> {
    await this.getOrThrow(id);

    const post = await this.prisma.blogPost.update({
      where: { id },
      data: { status: PostStatus.DRAFT },
      include: postInclude,
    });
    return this.toAdminResponse(post);
  }

  async remove(id: string, requesterId: string): Promise<void> {
    const existing = await this.getOrThrow(id);
    await this.prisma.blogPost.delete({ where: { id } });

    await this.auditLog.record({
      action: AuditAction.POST_DELETED,
      entity: 'BlogPost',
      entityId: id,
      userId: requesterId,
      metadata: { title: existing.title, slug: existing.slug },
    });
  }

  // ------------------------------------------------------------- internals

  private publicWhere(categorySlug?: string): Prisma.BlogPostWhereInput {
    return {
      status: PostStatus.PUBLISHED,
      categories: categorySlug
        ? { some: { category: { slug: categorySlug } } }
        : undefined,
    };
  }

  private resolvePublishedAt(
    nextStatus: PostStatus,
    current: Date | null,
  ): Date | undefined {
    const firstPublish = nextStatus === PostStatus.PUBLISHED && current === null;
    return firstPublish ? new Date() : undefined;
  }

  private async getOrThrow(id: string): Promise<PostWithRelations> {
    const post = await this.prisma.blogPost.findUnique({
      where: { id },
      include: postInclude,
    });
    if (!post) {
      throw new NotFoundException({
        error: ErrorCode.NOT_FOUND,
        message: 'Post not found',
      });
    }
    return post;
  }

  private assertHasCategory(count: number): void {
    if (count === 0) {
      throw new BadRequestException({
        error: ErrorCode.VALIDATION_ERROR,
        message: 'Validation failed',
        details: [
          {
            field: 'categoryIds',
            message: 'A published post requires at least one category',
          },
        ],
      });
    }
  }

  private async assertCategoriesExist(ids: string[]): Promise<void> {
    if (ids.length === 0) {
      return;
    }
    const found = await this.prisma.category.count({
      where: { id: { in: ids } },
    });
    if (found !== ids.length) {
      throw new BadRequestException({
        error: ErrorCode.VALIDATION_ERROR,
        message: 'One or more categories do not exist',
      });
    }
  }

  private async assertFeaturedImageExists(
    id?: string | null,
  ): Promise<void> {
    if (!id) {
      return;
    }
    const media = await this.prisma.mediaAsset.findUnique({ where: { id } });
    if (!media) {
      throw new BadRequestException({
        error: ErrorCode.VALIDATION_ERROR,
        message: 'Featured image does not exist',
      });
    }
  }

  private resolveSlug(provided: string | undefined, title: string): string {
    if (provided) {
      return provided;
    }

    const derived = slugify(title, SLUG_MAX_LENGTH);
    if (!derived) {
      throw new BadRequestException({
        error: ErrorCode.VALIDATION_ERROR,
        message:
          'A slug could not be derived from this title — provide one explicitly',
      });
    }
    return derived;
  }

  private async assertSlugAvailable(slug: string): Promise<void> {
    const conflict = await this.prisma.blogPost.findUnique({ where: { slug } });
    if (conflict) {
      throw new ConflictException({
        error: ErrorCode.SLUG_CONFLICT,
        message: 'A post with this slug already exists',
      });
    }
  }

  private toCategorySummaries(post: PostWithRelations) {
    return post.categories.map(({ category }) => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
    }));
  }

  private toPublicSummary(post: PostWithRelations): PublicPostSummaryDto {
    const usesDefaultByline =
      Boolean(post.editorialDraft) ||
      ADMIN_PLACEHOLDER_BYLINES.has(post.author.name.trim().toLowerCase());

    return {
      id: post.id,
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      featuredImageUrl: post.featuredImage?.url ?? null,
      categories: this.toCategorySummaries(post),
      author: usesDefaultByline
        ? DEFAULT_ARTICLE_AUTHOR
        : { name: post.author.name },
      publishedAt: post.publishedAt,
      updatedAt: post.updatedAt,
    };
  }

  private toPublicDetail(post: PostWithRelations): PublicPostDetailDto {
    return {
      ...this.toPublicSummary(post),
      content: post.content,
      metaTitle: post.metaTitle,
      metaDescription: post.metaDescription,
      metaKeywords: this.asStringArray(post.metaKeywords),
    };
  }

  private toAdminResponse(post: PostWithRelations): AdminPostResponseDto {
    return {
      id: post.id,
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content,
      status: post.status,
      source: post.source,
      author: { id: post.author.id, name: post.author.name },
      categories: this.toCategorySummaries(post),
      featuredImageId: post.featuredImageId,
      featuredImageUrl: post.featuredImage?.url ?? null,
      publishedAt: post.publishedAt,
      metaTitle: post.metaTitle,
      metaDescription: post.metaDescription,
      metaKeywords: this.asStringArray(post.metaKeywords),
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
    };
  }

  private asStringArray(value: Prisma.JsonValue): string[] {
    if (!Array.isArray(value)) {
      return [];
    }
    return value.filter((item): item is string => typeof item === 'string');
  }
}
