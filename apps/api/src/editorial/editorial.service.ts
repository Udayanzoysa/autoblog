import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EditorialStatus, Prisma } from '@prisma/client';
import { isEmail } from 'class-validator';
import { createHash } from 'node:crypto';
import type { AuthenticatedUser } from '../auth/types/authenticated-user';
import { sanitizeRichText, stripTags } from '../common/utils/sanitize-content';
import { PrismaService } from '../prisma/prisma.service';
import {
  ApproveDraftDto,
  EditDraftDto,
  ImageReplyDto,
  RecordDeliveryDto,
  SubmitDraftDto,
} from './editorial.dto';
import { normalizeEditorialImage } from './editorial-image';

const reviewSelect = {
  id: true,
  revision: true,
  status: true,
  title: true,
  slug: true,
  excerpt: true,
  content: true,
  metaTitle: true,
  metaDescription: true,
  sources: true,
  imageFileName: true,
  scheduledAt: true,
  publishedPostId: true,
  deliveries: { select: { revision: true, recipient: true, sentAt: true } },
} satisfies Prisma.EditorialDraftSelect;

const nextRevision = {
  status: EditorialStatus.PENDING_REVIEW,
  revision: { increment: 1 },
  approvedById: null,
  scheduledAt: null,
};

export function isEditorialSlot(date: Date): boolean {
  // 08:00 and 20:00 Asia/Colombo are 02:30 and 14:30 UTC.
  return (
    [2, 14].includes(date.getUTCHours()) &&
    date.getUTCMinutes() === 30 &&
    date.getUTCSeconds() === 0 &&
    date.getUTCMilliseconds() === 0
  );
}

function isUniqueViolation(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  );
}

@Injectable()
export class EditorialService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  getReviewers(): string[] {
    const addresses = this.config
      .get<string>('EDITORIAL_REVIEWERS', '')
      .split(',')
      .map((address) => address.trim().toLowerCase())
      .filter(Boolean);
    const unique = [...new Set(addresses)];
    return unique.length === 2 && unique.every((email) => isEmail(email))
      ? unique
      : [];
  }

  async submit(dto: SubmitDraftDto) {
    this.requireReviewers();
    const existing = await this.prisma.editorialDraft.findUnique({
      where: { externalId: dto.externalId },
      select: { id: true, revision: true, status: true },
    });
    if (existing) return { data: existing };

    const sources = dto.sources.map(({ url, title }) => ({
      url: new URL(url).href,
      title: stripTags(title),
    }));
    if (
      new Set(sources.map(({ url }) => url)).size < 2 ||
      sources.some(({ title }) => !title)
    ) {
      throw new BadRequestException(
        'Include at least two distinct HTTPS sources with titles',
      );
    }
    const categoryCount = await this.prisma.category.count({
      where: { id: { in: dto.categoryIds } },
    });
    if (categoryCount !== dto.categoryIds.length)
      throw new BadRequestException('A category no longer exists');
    await this.assertPublicSlugAvailable(this.prisma, dto.slug);

    try {
      const data = await this.prisma.editorialDraft.upsert({
        where: { externalId: dto.externalId },
        create: {
          ...this.articleFields(dto),
          externalId: dto.externalId,
          categoryIds: dto.categoryIds,
          sources,
        },
        update: {},
        select: { id: true, revision: true, status: true },
      });
      return { data };
    } catch (error) {
      if (isUniqueViolation(error)) {
        const data = await this.prisma.editorialDraft.findUnique({
          where: { externalId: dto.externalId },
          select: { id: true, revision: true, status: true },
        });
        if (data) return { data };
        throw new ConflictException(
          'That article slug is already in the review queue',
        );
      }
      throw error;
    }
  }

  async topics() {
    const [queued, posts] = await this.prisma.$transaction([
      this.prisma.editorialDraft.findMany({
        select: { slug: true, title: true, externalId: true },
        orderBy: { createdAt: 'desc' },
        take: 200,
      }),
      this.prisma.blogPost.findMany({
        select: { slug: true, title: true },
        orderBy: { updatedAt: 'desc' },
        take: 200,
      }),
    ]);
    return { data: [...queued, ...posts] };
  }

  async pendingDeliveries() {
    const batches = await Promise.all(
      this.requireReviewers().map(
        (recipient) =>
          this.prisma.$queryRaw<
            {
              draftId: string;
              revision: number;
              recipient: string;
              title: string;
              excerpt: string;
              content: string;
              sources: Prisma.JsonValue;
              hasImage: boolean;
            }[]
          >`
        SELECT d.id AS "draftId", d.revision, ${recipient}::text AS recipient, d.title, d.excerpt,
          d.content, d.sources, (d.image_file_name IS NOT NULL) AS "hasImage"
        FROM editorial_drafts d
        WHERE d.status = 'PENDING_REVIEW' AND NOT EXISTS (
          SELECT 1 FROM editorial_deliveries s
          WHERE s.draft_id = d.id AND s.revision = d.revision AND s.recipient = ${recipient}
        )
        ORDER BY d.updated_at DESC, d.id
        LIMIT 10
      `,
      ),
    );
    return { data: batches.flat() };
  }

  async recordDelivery(dto: RecordDeliveryDto) {
    const recipient = dto.recipient.toLowerCase();
    if (!this.requireReviewers().includes(recipient))
      throw new ForbiddenException('Unknown reviewer');
    const draft = await this.prisma.editorialDraft.findUnique({
      where: { id: dto.draftId },
      select: { id: true, revision: true },
    });
    if (!draft || dto.revision > draft.revision)
      throw new NotFoundException('Draft revision not found');
    const key = { draftId: dto.draftId, revision: dto.revision, recipient };
    await this.prisma.editorialDelivery.createMany({
      data: { ...key, threadId: dto.threadId, messageId: dto.messageId },
      skipDuplicates: true,
    });
    const delivery = await this.prisma.editorialDelivery.findUnique({
      where: { draftId_revision_recipient: key },
    });
    if (
      delivery?.threadId !== dto.threadId ||
      delivery.messageId !== dto.messageId
    ) {
      throw new ConflictException(
        'The Gmail thread or message is already associated with a delivery',
      );
    }
    return { data: { sentAt: delivery.sentAt } };
  }

  async replyThreads() {
    const reviewers = this.requireReviewers();
    const data = await this.prisma.$queryRaw<
      { threadId: string; recipient: string; messageId: string }[]
    >`
      SELECT s.thread_id AS "threadId", s.recipient, s.message_id AS "messageId"
      FROM editorial_deliveries s
      JOIN editorial_drafts d ON d.id = s.draft_id AND d.revision = s.revision
      WHERE d.status <> 'PUBLISHED' AND s.recipient IN (${Prisma.join(reviewers)})
      ORDER BY s.sent_at DESC
    `;
    return { data };
  }

  async attachImage(dto: ImageReplyDto) {
    const sender = dto.from.toLowerCase();
    if (!this.requireReviewers().includes(sender))
      throw new ForbiddenException('Unknown reviewer');
    const delivery = await this.prisma.editorialDelivery.findUnique({
      where: { threadId: dto.threadId },
    });
    if (
      !delivery ||
      delivery.recipient !== sender ||
      delivery.messageId === dto.messageId
    ) {
      throw new ForbiddenException(
        'The email is outside the reviewer’s draft thread',
      );
    }
    const duplicate = await this.prisma.editorialImageReply.findUnique({
      where: { messageId: dto.messageId },
    });
    if (duplicate?.draftId === delivery.draftId)
      return { data: { duplicate: true } };
    const bytes = await normalizeEditorialImage(dto.imageBase64);
    const hash = createHash('sha256').update(bytes).digest('hex');
    const fileName = dto.fileName
      .split(/[\\/]/)
      .at(-1)
      ?.replace(/[\p{Cc}\p{Cf}]/gu, '')
      .trim();
    return this.prisma.$transaction(async (tx) => {
      const receipt = await tx.editorialImageReply.createMany({
        data: { messageId: dto.messageId, draftId: delivery.draftId, hash },
        skipDuplicates: true,
      });
      if (!receipt.count) return { data: { duplicate: true } };
      const updated = await tx.editorialDraft.updateMany({
        where: {
          id: delivery.draftId,
          revision: delivery.revision,
          status: { not: EditorialStatus.PUBLISHED },
        },
        data: {
          ...nextRevision,
          imageBytes: new Uint8Array(bytes),
          imageFileName: fileName || 'review-image.webp',
        },
      });
      if (!updated.count)
        throw new ConflictException(
          'Reply to the latest review email to change the image',
        );
      return {
        data: { draftId: delivery.draftId, revision: delivery.revision + 1 },
      };
    });
  }

  async queue(user: AuthenticatedUser, draftId?: string) {
    this.assertReviewer(user);
    const drafts = await this.prisma.editorialDraft.findMany({
      where: draftId ? { id: draftId } : undefined,
      select: reviewSelect,
      orderBy: { updatedAt: 'desc' },
      take: 50,
    });
    return {
      reviewers: this.requireReviewers(),
      data: drafts.map(({ imageFileName, deliveries, ...draft }) => ({
        ...draft,
        hasImage: Boolean(imageFileName),
        deliveries: deliveries.filter(
          (delivery) => delivery.revision === draft.revision,
        ),
      })),
    };
  }

  async getImage(user: AuthenticatedUser, id: string, revision?: number) {
    this.assertReviewer(user);
    const draft = await this.prisma.editorialDraft.findUnique({
      where: { id },
      select: { imageBytes: true, revision: true },
    });
    if (draft && revision !== undefined && draft.revision !== revision) {
      throw new ConflictException(
        'The draft changed. Reload the review queue.',
      );
    }
    if (!draft?.imageBytes)
      throw new NotFoundException('Draft image not found');
    return Buffer.from(draft.imageBytes);
  }

  async edit(user: AuthenticatedUser, id: string, dto: EditDraftDto) {
    this.assertReviewer(user);
    const fields = this.articleFields(dto);
    try {
      return await this.prisma.$transaction(async (tx) => {
        await this.assertPublicSlugAvailable(tx, fields.slug);
        const updated = await tx.editorialDraft.updateMany({
          where: {
            id,
            revision: dto.revision,
            status: { not: EditorialStatus.PUBLISHED },
          },
          data: { ...fields, ...nextRevision },
        });
        if (!updated.count)
          throw new ConflictException(
            'The draft changed. Reload the review queue.',
          );
        await tx.auditLog.create({
          data: {
            entity: 'EditorialDraft',
            entityId: id,
            action: 'EDITORIAL_EDITED',
            userId: user.id,
            metadata: { revision: dto.revision + 1 },
          },
        });
        return { data: { id, revision: dto.revision + 1 } };
      });
    } catch (error) {
      if (isUniqueViolation(error))
        throw new ConflictException('That slug is in use');
      throw error;
    }
  }

  async approve(user: AuthenticatedUser, id: string, dto: ApproveDraftDto) {
    this.assertReviewer(user);
    const scheduledAt = new Date(dto.scheduledAt);
    if (!isEditorialSlot(scheduledAt) || scheduledAt.getTime() <= Date.now()) {
      throw new BadRequestException(
        'Choose a future 08:00 or 20:00 Asia/Colombo slot',
      );
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
        const draft = await tx.editorialDraft.findUnique({
          where: { id },
          select: { slug: true },
        });
        if (!draft) throw new NotFoundException('Draft not found');
        await this.assertPublicSlugAvailable(tx, draft.slug);
        const updated = await tx.editorialDraft.updateMany({
          where: {
            id,
            revision: dto.revision,
            status: { not: EditorialStatus.PUBLISHED },
            AND: this.requireReviewers().map((recipient) => ({
              deliveries: { some: { recipient, revision: dto.revision } },
            })),
          },
          data: {
            status: EditorialStatus.APPROVED,
            approvedById: user.id,
            scheduledAt,
          },
        });
        if (!updated.count)
          throw new ConflictException(
            'Approval requires the latest draft and both review emails',
          );
        await tx.auditLog.create({
          data: {
            entity: 'EditorialDraft',
            entityId: id,
            action: 'EDITORIAL_APPROVED',
            userId: user.id,
            metadata: {
              revision: dto.revision,
              scheduledAt: scheduledAt.toISOString(),
            },
          },
        });
        return { data: { id, revision: dto.revision, scheduledAt } };
      });
    } catch (error) {
      if (isUniqueViolation(error))
        throw new ConflictException(
          'An article is already reserved for this slot',
        );
      throw error;
    }
  }

  async assertPublicSlugAvailable(tx: Prisma.TransactionClient, slug: string) {
    const [post, redirect] = await Promise.all([
      tx.blogPost.findUnique({ where: { slug }, select: { id: true } }),
      tx.slugRedirect.findUnique({
        where: { entityType_oldSlug: { entityType: 'POST', oldSlug: slug } },
      }),
    ]);
    if (post || redirect)
      throw new ConflictException(
        'That slug is reserved for an existing article or redirect',
      );
  }

  private articleFields(dto: SubmitDraftDto | EditDraftDto) {
    const fields = {
      title: stripTags(dto.title),
      slug: dto.slug,
      excerpt: stripTags(dto.excerpt),
      metaTitle: stripTags(dto.metaTitle),
      metaDescription: stripTags(dto.metaDescription),
      content: sanitizeRichText(dto.content, ['img', 'h1']),
    };
    if (
      fields.title.length < 5 ||
      fields.excerpt.length < 20 ||
      fields.metaTitle.length < 5 ||
      fields.metaDescription.length < 20 ||
      stripTags(fields.content).length < 200
    ) {
      throw new BadRequestException(
        'Include a readable title, excerpt, article body, and SEO fields',
      );
    }
    return fields;
  }

  private requireReviewers(): string[] {
    const reviewers = this.getReviewers();
    if (!reviewers.length)
      throw new ServiceUnavailableException(
        'Configure two editorial reviewers',
      );
    return reviewers;
  }

  private assertReviewer(user: AuthenticatedUser) {
    if (!this.requireReviewers().includes(user.email.toLowerCase())) {
      throw new ForbiddenException(
        'This account is outside the editorial reviewer list',
      );
    }
  }
}
