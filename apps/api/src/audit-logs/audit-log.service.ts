import { Injectable, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export const AuditAction = {
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGIN_FAILED: 'LOGIN_FAILED',
  USER_CREATED: 'USER_CREATED',
  USER_DELETED: 'USER_DELETED',
  POST_CREATED: 'POST_CREATED',
  POST_PUBLISHED: 'POST_PUBLISHED',
  POST_DELETED: 'POST_DELETED',
  MEDIA_UPLOADED: 'MEDIA_UPLOADED',
  MEDIA_DELETED: 'MEDIA_DELETED',
  BACKUP_TRIGGERED: 'BACKUP_TRIGGERED',
  BACKUP_FAILED: 'BACKUP_FAILED',
} as const;

export type AuditActionValue = (typeof AuditAction)[keyof typeof AuditAction];

export interface AuditEntry {
  action: AuditActionValue;
  userId?: string;
  entity?: string;
  entityId?: string;
  metadata?: Prisma.InputJsonValue;
  ipAddress?: string;
}

@Injectable()
export class AuditLogService {
  private readonly logger = new Logger(AuditLogService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Append-only audit trail (BR-010). Never store passwords or tokens in
   * `metadata`. Failures are swallowed so auditing cannot break a request.
   */
  async record(entry: AuditEntry): Promise<void> {
    try {
      await this.prisma.auditLog.create({
        data: {
          action: entry.action,
          userId: entry.userId,
          entity: entry.entity,
          entityId: entry.entityId,
          metadata: entry.metadata,
          ipAddress: entry.ipAddress,
        },
      });
    } catch (error) {
      this.logger.error(
        `Failed to write audit log for action ${entry.action}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }
}
