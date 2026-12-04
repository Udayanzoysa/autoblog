import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, timingSafeEqual } from 'node:crypto';
import type { Request } from 'express';

@Injectable()
export class EditorialWorkflowGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const expected = this.config.get<string>('EDITORIAL_WORKFLOW_KEY');
    const supplied = context
      .switchToHttp()
      .getRequest<Request>()
      .get('X-Editorial-Key');
    if (!expected || expected.length < 32 || !supplied) return false;

    return timingSafeEqual(
      createHash('sha256').update(expected).digest(),
      createHash('sha256').update(supplied).digest(),
    );
  }
}
