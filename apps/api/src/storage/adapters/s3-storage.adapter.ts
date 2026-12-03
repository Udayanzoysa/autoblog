import { Injectable } from '@nestjs/common';
import type { StorageAdapter } from '../storage.types';

/**
 * Phase 2 stub. Switching STORAGE_ADAPTER=s3 will fail loudly until the
 * real S3 implementation lands (ADR-003).
 */
@Injectable()
export class S3StorageAdapter implements StorageAdapter {
  upload(): Promise<void> {
    return Promise.reject(
      new Error('S3StorageAdapter is not implemented in Phase 1'),
    );
  }

  delete(): Promise<void> {
    return Promise.reject(
      new Error('S3StorageAdapter is not implemented in Phase 1'),
    );
  }
}
