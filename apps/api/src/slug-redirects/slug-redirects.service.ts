import { Injectable } from '@nestjs/common';
import { RedirectEntityType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SlugRedirectsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Record old → new and collapse any prior redirects that pointed at `oldSlug`
   * so chains resolve in one hop to the latest canonical slug.
   */
  async recordRename(
    entityType: RedirectEntityType,
    oldSlug: string,
    newSlug: string,
  ): Promise<void> {
    if (oldSlug === newSlug) {
      return;
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.slugRedirect.updateMany({
        where: { entityType, newSlug: oldSlug },
        data: { newSlug },
      });

      // Never redirect the new canonical slug away from itself.
      await tx.slugRedirect.deleteMany({
        where: { entityType, oldSlug: newSlug },
      });

      await tx.slugRedirect.upsert({
        where: {
          entityType_oldSlug: { entityType, oldSlug },
        },
        create: { entityType, oldSlug, newSlug },
        update: { newSlug },
      });
    });
  }

  async resolve(
    entityType: RedirectEntityType,
    oldSlug: string,
  ): Promise<string | null> {
    const row = await this.prisma.slugRedirect.findUnique({
      where: { entityType_oldSlug: { entityType, oldSlug } },
    });
    return row?.newSlug ?? null;
  }
}
