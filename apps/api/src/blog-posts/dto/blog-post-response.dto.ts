import { PostSource, PostStatus } from '@prisma/client';

export class PostCategorySummaryDto {
  id!: string;
  name!: string;
  slug!: string;
}

export class PostAuthorSummaryDto {
  name!: string;
  jobTitle?: string;
  employer?: { name: string; description: string };
}

/**
 * Public shape. `source` and other AI metadata are deliberately absent so
 * generated posts are indistinguishable from manual ones (BR-AI-007).
 */
export class PublicPostSummaryDto {
  id!: string;
  title!: string;
  slug!: string;
  excerpt!: string;
  featuredImageUrl!: string | null;
  categories!: PostCategorySummaryDto[];
  author!: PostAuthorSummaryDto;
  publishedAt!: Date | null;
  updatedAt!: Date;
}

export class PublicPostDetailDto extends PublicPostSummaryDto {
  content!: string;
  metaTitle!: string | null;
  metaDescription!: string | null;
  metaKeywords!: string[];
}

export class AdminPostResponseDto {
  id!: string;
  title!: string;
  slug!: string;
  excerpt!: string;
  content!: string;
  status!: PostStatus;
  source!: PostSource;
  author!: PostAuthorSummaryDto & { id: string };
  categories!: PostCategorySummaryDto[];
  featuredImageId!: string | null;
  featuredImageUrl!: string | null;
  publishedAt!: Date | null;
  metaTitle!: string | null;
  metaDescription!: string | null;
  metaKeywords!: string[];
  createdAt!: Date;
  updatedAt!: Date;
}
