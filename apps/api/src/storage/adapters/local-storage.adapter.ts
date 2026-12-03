import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import type { StorageAdapter } from '../storage.types';

@Injectable()
export class LocalStorageAdapter implements StorageAdapter {
  private readonly logger = new Logger(LocalStorageAdapter.name);
  private readonly root: string;

  constructor(private readonly config: ConfigService) {
    // Relative paths are resolved from the API package root so the same
    // STORAGE_PATH works whether Nest is launched from the monorepo root or
    // from apps/api.
    const configured = this.config.get<string>('STORAGE_PATH', '../../storage');
    this.root = isAbsolute(configured)
      ? configured
      : resolve(process.cwd(), configured);
  }

  getRoot(): string {
    return this.root;
  }

  async upload(
    file: Buffer,
    storageKey: string,
    _mimeType: string,
  ): Promise<void> {
    const absolute = this.resolveKey(storageKey);
    await mkdir(dirname(absolute), { recursive: true });
    await writeFile(absolute, file);
  }

  async delete(storageKey: string): Promise<void> {
    const absolute = this.resolveKey(storageKey);
    try {
      await unlink(absolute);
    } catch (error) {
      // Missing files are treated as already deleted so a partial failure
      // during a previous attempt does not leave the DB stuck.
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
        throw error;
      }
      this.logger.warn(`Storage key already absent: ${storageKey}`);
    }
  }

  private resolveKey(storageKey: string): string {
    // Reject path traversal before joining — keys always come from the
    // media service, but defence in depth matters for a public /uploads mount.
    if (
      storageKey.includes('..') ||
      storageKey.startsWith('/') ||
      storageKey.startsWith('\\')
    ) {
      throw new Error(`Invalid storage key: ${storageKey}`);
    }
    return join(this.root, storageKey);
  }
}
