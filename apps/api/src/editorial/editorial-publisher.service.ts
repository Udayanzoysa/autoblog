import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnModuleDestroy,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  EditorialStatus,
  PostSource,
  PostStatus,
  UserStatus,
} from '@prisma/client';
import { sanitizeRichText } from '../common/utils/sanitize-content';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';
import type { StorageUploadResult } from '../storage/storage.types';
import { EditorialService, isEditorialSlot } from './editorial.service';

const SLOT_GRACE_MS = 10 * 60_000;

function escapeHtml(value: string): string {
  const escaped: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  return value.replace(/[&<>"']/g, (character) => escaped[character]);
}

@Injectable()
export class EditorialPublisherService
  implements OnApplicationBootstrap, OnModuleDestroy
{
  private readonly logger = new Logger(EditorialPublisherService.name);
  private timer?: NodeJS.Timeout;
  private running = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly editorial: EditorialService,
    private readonly storage: StorageService,
  ) {}

  onApplicationBootstrap() {
    if (this.config.get('EDITORIAL_PUBLISH_ENABLED') !== 'true') return;
    this.timer = setInterval(() => void this.tick(), 15_000);
    this.timer.unref();
    void this.tick();
  }

  onModuleDestroy() {
    clearInterval(this.timer);
  }

  private async tick() {
    if (this.running) return;
    this.running = true;
    try {
      await this.publishDue(new Date());
    } catch (error) {
      this.logger.error(
        'Could not run the editorial publishing check',
        error instanceof Error ? error.message : undefined,
      );
    } finally {
      this.running = false;
    }
  }

  async publishDue(now: Date) {
    if (this.config.get('EDITORIAL_PUBLISH_ENABLED') !== 'true') return;
    const cutoff = new Date(now.getTime() - SLOT_GRACE_MS);
    await this.prisma.editorialDraft.updateMany({
      where: { status: EditorialStatus.APPROVED, scheduledAt: { lt: cutoff } },
      data: { status: EditorialStatus.MISSED },
    });
    const reviewers = this.editorial.getReviewers();
    if (!reviewers.length) return;
    const due = await this.prisma.editorialDraft.findMany({
      where: {
        status: EditorialStatus.APPROVED,
        scheduledAt: { gte: cutoff, lte: now },
      },
      select: { id: true, revision: true, scheduledAt: true },
    });
    for (const draft of due) {
      if (!draft.scheduledAt || !isEditorialSlot(draft.scheduledAt)) continue;
      try {
        await this.release(
          draft.id,
          draft.revision,
          draft.scheduledAt,
          now,
          reviewers,
        );
      } catch (error) {
        // Leave the approval available for a retry within the same slot window.
        this.logger.error(
          `Editorial draft ${draft.id} could not publish`,
          error instanceof Error ? error.message : undefined,
        );
      }
    }
  }

  private async release(
    id: string,
    revision: number,
    scheduledAt: Date,
    now: Date,
    reviewers: string[],
  ) {
    let upload: StorageUploadResult | undefined;
    try {
      await this.prisma.$transaction(async (tx) => {
        // The conditional write locks the exact draft revision and its slot until commit.
        const claim = await tx.editorialDraft.updateMany({
          where: {
            id,
            revision,
            scheduledAt,
            status: EditorialStatus.APPROVED,
            approvedBy: {
              is: {
                status: UserStatus.ACTIVE,
                email: { in: reviewers, mode: 'insensitive' },
              },
            },
            AND: reviewers.map((recipient) => ({
              deliveries: { some: { revision, recipient } },
            })),
          },
          data: { status: EditorialStatus.PUBLISHED },
        });
        if (!claim.count) return;

        const draft = await tx.editorialDraft.findUniqueOrThrow({
          where: { id },
        });
        if (!draft.approvedById)
          throw new Error('The draft needs an active approving reviewer');
        await this.editorial.assertPublicSlugAvailable(tx, draft.slug);
        let featuredImageId: string | undefined;
        if (draft.imageBytes) {
          upload = await this.storage.upload(
            Buffer.from(draft.imageBytes),
            'review-image.webp',
            'image/webp',
            'images',
          );
          const image = await tx.mediaAsset.create({
            data: {
              ...upload,
              originalFilename: draft.imageFileName ?? 'review-image.webp',
              mimeType: 'image/webp',
              sizeBytes: draft.imageBytes.byteLength,
              uploadedById: draft.approvedById,
            },
          });
          featuredImageId = image.id;
        }
        const sources = draft.sources as { url: string; title: string }[];
        const references = sources
          .map(
            ({ url, title }) =>
              `<li><a href="${escapeHtml(url)}">${title}</a></li>`,
          )
          .join('');

        const post = await tx.blogPost.create({
          data: {
            title: draft.title,
            slug: draft.slug,
            excerpt: draft.excerpt,
            content: sanitizeRichText(
              `${draft.content}<h2>Sources</h2><ul>${references}</ul>`,
            ),
            metaTitle: draft.metaTitle,
            metaDescription: draft.metaDescription,
            source: PostSource.AI_GENERATED,
            status: PostStatus.PUBLISHED,
            publishedAt: now,
            authorId: draft.approvedById,
            featuredImageId,
            categories: {
              create: draft.categoryIds.map((categoryId) => ({ categoryId })),
            },
          },
        });
        await tx.editorialDraft.update({
          where: { id },
          data: { publishedPostId: post.id },
        });
        await tx.auditLog.create({
          data: {
            entity: 'EditorialDraft',
            entityId: id,
            action: 'EDITORIAL_PUBLISHED',
            userId: draft.approvedById,
            metadata: {
              revision,
              publishedPostId: post.id,
              scheduledAt: scheduledAt.toISOString(),
            },
          },
        });
      });
    } catch (error) {
      if (upload) {
        try {
          // A lost connection during commit can leave the transaction outcome ambiguous.
          const committed = await this.prisma.mediaAsset.findFirst({
            where: { storageKey: upload.storageKey },
            select: { id: true },
          });
          if (!committed) await this.storage.delete(upload.storageKey);
        } catch {
          this.logger.warn(
            `Could not verify storage cleanup for editorial draft ${id}`,
          );
        }
      }
      throw error;
    }
  }
}
