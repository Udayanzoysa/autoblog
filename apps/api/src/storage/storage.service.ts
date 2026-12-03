import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { extname } from 'node:path';
import {
  STORAGE_ADAPTER,
  type StorageAdapter,
  type StorageUploadResult,
} from './storage.types';

export type StorageCategory = 'images' | 'attachments';

@Injectable()
export class StorageService {
  private readonly publicBase: string;

  constructor(
    @Inject(STORAGE_ADAPTER) private readonly adapter: StorageAdapter,
    private readonly config: ConfigService,
  ) {
    const configured = this.config.get<string>('STORAGE_PUBLIC_URL');
    if (configured) {
      this.publicBase = configured.replace(/\/$/, '');
    } else {
      // Falls back to the live PORT so a shell override (e.g. PORT=3002) keeps
      // returned URLs reachable without editing .env.
      const port = this.config.get<number>('PORT', 3001);
      this.publicBase = `http://localhost:${port}/uploads`;
    }
  }

  async upload(
    file: Buffer,
    originalFilename: string,
    mimeType: string,
    category: StorageCategory,
  ): Promise<StorageUploadResult> {
    const storageKey = this.buildKey(originalFilename, category);
    await this.adapter.upload(file, storageKey, mimeType);
    return { storageKey, url: this.getPublicUrl(storageKey) };
  }

  async delete(storageKey: string): Promise<void> {
    await this.adapter.delete(storageKey);
  }

  getPublicUrl(storageKey: string): string {
    return `${this.publicBase}/${storageKey.replace(/\\/g, '/')}`;
  }

  /**
   * UUID filename under images|attachments/YYYY/MM/ — never the original name
   * (storage-architecture.md).
   */
  private buildKey(
    originalFilename: string,
    category: StorageCategory,
  ): string {
    const now = new Date();
    const year = String(now.getUTCFullYear());
    const month = String(now.getUTCMonth() + 1).padStart(2, '0');
    const ext = this.safeExtension(originalFilename, category);
    return `${category}/${year}/${month}/${randomUUID()}${ext}`;
  }

  private safeExtension(
    originalFilename: string,
    category: StorageCategory,
  ): string {
    const raw = extname(originalFilename).toLowerCase();
    const allowed =
      category === 'images'
        ? new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif'])
        : new Set(['.pdf']);
    if (allowed.has(raw)) {
      // Normalize .jpeg → .jpg for a consistent URL surface.
      return raw === '.jpeg' ? '.jpg' : raw;
    }
    return category === 'images' ? '.bin' : '.pdf';
  }
}
