export class CategoryResponseDto {
  id!: string;
  name!: string;
  slug!: string;
  description!: string | null;
  metaTitle!: string | null;
  metaDescription!: string | null;
  metaKeywords!: string[];
  /** Published posts only, so public pages can render an empty state. */
  publishedPostCount!: number;
  createdAt!: Date;
  updatedAt!: Date;
}
