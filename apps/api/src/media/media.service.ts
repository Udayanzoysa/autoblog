import {
  Injectable,
  NotFoundException,
  PayloadTooLargeException,
  UnsupportedMediaTypeException,
  ConflictException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MediaAsset, PostStatus, Prisma } from '@prisma/client';
import {
  buildMeta,
  type PaginationMeta,
} from '../common/dto/pagination-query.dto';
import { ErrorCode } from '../common/errors/error-codes';
import { AuditAction, AuditLogService } from '../audit-logs/audit-log.service';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService, type StorageCategory } from '../storage/storage.service';
import { ListMediaQueryDto } from './dto/list-media-query.dto';
import { MediaResponseDto } from './dto/media-response.dto';

const IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const DOCUMENT_MIME_TYPES = new Set(['application/pdf']);

const ALLOWED_MIME_TYPES = new Set([
  ...IMAGE_MIME_TYPES,
  ...DOCUMENT_MIME_TYPES,
]);

/** Hard ceiling for documents; images use MAX_UPLOAD_SIZE_MB (default 10). */
const MAX_DOCUMENT_SIZE_MB = 25;

@Injectable()
export class MediaService {
  private readonly maxImageBytes: number;
  private readonly maxDocumentBytes: number;

  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly auditLog: AuditLogService,
    config: ConfigService,
  ) {
    const imageMb = Number(config.get<string>('MAX_UPLOAD_SIZE_MB', '10'));
    this.maxImageBytes = (Number.isFinite(imageMb) ? imageMb : 10) * 1024 * 1024;
    this.maxDocumentBytes = MAX_DOCUMENT_SIZE_MB * 1024 * 1024;
  }

  async findAll(query: ListMediaQueryDto): Promise<{
    data: MediaResponseDto[];
    meta: PaginationMeta;
  }> {
    const where = this.buildWhere(query);
    const [total, rows] = await this.prisma.$transaction([
      this.prisma.mediaAsset.count({ where }),
      this.prisma.mediaAsset.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        include: {
          _count: {
            select: {
              featuredIn: { where: { status: PostStatus.PUBLISHED } },
            },
          },
        },
      }),
    ]);

    return {
      data: rows.map((row) => this.toResponse(row, row._count.featuredIn)),
      meta: buildMeta(total, query.page, query.limit),
    };
  }

  async findById(id: string): Promise<MediaResponseDto> {
    const asset = await this.prisma.mediaAsset.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            featuredIn: { where: { status: PostStatus.PUBLISHED } },
          },
        },
      },
    });
    if (!asset) {
      throw new NotFoundException({
        error: ErrorCode.NOT_FOUND,
        message: 'Media asset not found',
      });
    }
    return this.toResponse(asset, asset._count.featuredIn);
  }

  async upload(
    file: Express.Multer.File,
    uploadedById: string,
  ): Promise<MediaResponseDto> {
    this.assertAllowedType(file.mimetype);
    this.assertWithinSizeLimit(file.mimetype, file.size);

    const category = this.categoryFor(file.mimetype);
    const stored = await this.storage.upload(
      file.buffer,
      file.originalname,
      file.mimetype,
      category,
    );

    try {
      const asset = await this.prisma.mediaAsset.create({
        data: {
          originalFilename: file.originalname.slice(0, 500),
          storageKey: stored.storageKey,
          mimeType: file.mimetype,
          sizeBytes: file.size,
          url: stored.url,
          uploadedById,
        },
      });

      await this.auditLog.record({
        action: AuditAction.MEDIA_UPLOADED,
        userId: uploadedById,
        entity: 'MediaAsset',
        entityId: asset.id,
        metadata: {
          mimeType: asset.mimeType,
          sizeBytes: asset.sizeBytes,
          originalFilename: asset.originalFilename,
        },
      });

      return this.toResponse(asset, 0);
    } catch (error) {
      // Roll back the file if the DB insert fails so storage does not leak.
      await this.storage.delete(stored.storageKey).catch(() => undefined);
      throw error;
    }
  }

  async remove(id: string, requesterId: string): Promise<void> {
    const asset = await this.prisma.mediaAsset.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            featuredIn: { where: { status: PostStatus.PUBLISHED } },
          },
        },
      },
    });
    if (!asset) {
      throw new NotFoundException({
        error: ErrorCode.NOT_FOUND,
        message: 'Media asset not found',
      });
    }

    // BR-005: block deletion while a published post still features the asset.
    if (asset._count.featuredIn > 0) {
      throw new ConflictException({
        error: ErrorCode.MEDIA_IN_USE,
        message: `This asset is the featured image on ${asset._count.featuredIn} published post(s). Remove it from those posts first.`,
      });
    }

    // Drafts that referenced it keep a null featured image via onDelete: SetNull.
    await this.prisma.mediaAsset.delete({ where: { id } });
    await this.storage.delete(asset.storageKey);

    await this.auditLog.record({
      action: AuditAction.MEDIA_DELETED,
      userId: requesterId,
      entity: 'MediaAsset',
      entityId: id,
      metadata: { originalFilename: asset.originalFilename },
    });
  }

  private buildWhere(query: ListMediaQueryDto): Prisma.MediaAssetWhereInput {
    const where: Prisma.MediaAssetWhereInput = {};

    if (query.type === 'image') {
      where.mimeType = { in: [...IMAGE_MIME_TYPES] };
    } else if (query.type === 'document') {
      where.mimeType = { in: [...DOCUMENT_MIME_TYPES] };
    }

    if (query.search?.trim()) {
      where.originalFilename = {
        contains: query.search.trim(),
        mode: 'insensitive',
      };
    }

    return where;
  }

  private assertAllowedType(mimeType: string): void {
    if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      throw new UnsupportedMediaTypeException({
        error: ErrorCode.INVALID_FILE_TYPE,
        message:
          'Only JPEG, PNG, WebP, GIF images and PDF documents are allowed',
      });
    }
  }

  private assertWithinSizeLimit(mimeType: string, sizeBytes: number): void {
    const isImage = IMAGE_MIME_TYPES.has(mimeType);
    const limit = isImage ? this.maxImageBytes : this.maxDocumentBytes;
    if (sizeBytes > limit) {
      const limitMb = Math.round(limit / (1024 * 1024));
      throw new PayloadTooLargeException({
        error: ErrorCode.FILE_TOO_LARGE,
        message: `File exceeds the ${limitMb} MB limit for ${isImage ? 'images' : 'documents'}`,
      });
    }
  }

  private categoryFor(mimeType: string): StorageCategory {
    return IMAGE_MIME_TYPES.has(mimeType) ? 'images' : 'attachments';
  }

  private toResponse(
    asset: MediaAsset,
    featuredInPublishedCount: number,
  ): MediaResponseDto {
    return {
      id: asset.id,
      originalFilename: asset.originalFilename,
      mimeType: asset.mimeType,
      sizeBytes: asset.sizeBytes,
      url: asset.url,
      uploadedById: asset.uploadedById,
      createdAt: asset.createdAt,
      featuredInPublishedCount,
    };
  }
}
