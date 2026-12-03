export interface StorageUploadResult {
  /** Relative key under the storage root, e.g. `images/2026/08/{uuid}.jpg`. */
  storageKey: string;
  /** Absolute public URL returned to clients. */
  url: string;
}

export interface StorageAdapter {
  upload(
    file: Buffer,
    storageKey: string,
    mimeType: string,
  ): Promise<void>;
  delete(storageKey: string): Promise<void>;
}

export const STORAGE_ADAPTER = Symbol('STORAGE_ADAPTER');
