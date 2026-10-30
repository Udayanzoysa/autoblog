export class MediaResponseDto {
  id!: string;
  originalFilename!: string;
  mimeType!: string;
  sizeBytes!: number;
  url!: string;
  uploadedById!: string;
  createdAt!: Date;
  /** Published posts that use this asset as their featured image. */
  featuredInPublishedCount!: number;
}
