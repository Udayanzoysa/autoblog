'use client';

import { useEffect, useState } from 'react';
import {
  cardClass,
  ErrorBanner,
  primaryButtonClass,
  secondaryButtonClass,
} from './ui';
import { ApiError } from '@/lib/api-client';
import {
  listMedia,
  uploadMedia,
  type AdminMedia,
} from '@/lib/admin-api';

interface MediaPickerProps {
  /** Restrict the library to images when picking for featured/inline use. */
  imagesOnly?: boolean;
  onClose: () => void;
  onSelect: (asset: AdminMedia) => void;
}

/**
 * Mount only while the dialog should be visible so each open starts with a
 * fresh loading state (avoids setState-in-effect on reopen).
 */
export function MediaPicker({
  imagesOnly = true,
  onClose,
  onSelect,
}: MediaPickerProps) {
  const [assets, setAssets] = useState<AdminMedia[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    listMedia({
      page: 1,
      limit: 50,
      type: imagesOnly ? 'image' : undefined,
    })
      .then((result) => {
        if (cancelled) return;
        setAssets(result.data);
        setError(null);
        setLoading(false);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(
          cause instanceof ApiError
            ? cause.message
            : 'Could not load the media library.',
        );
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [imagesOnly, reloadToken]);

  async function handleUpload(fileList: FileList | null) {
    const file = fileList?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    try {
      const uploaded = await uploadMedia(file);
      onSelect(uploaded);
      onClose();
    } catch (cause) {
      setError(
        cause instanceof ApiError ? cause.message : 'Upload failed.',
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Media library"
      onClick={onClose}
    >
      <div
        className={`${cardClass} flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
              Media library
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Choose an existing file or upload a new one.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={secondaryButtonClass}
          >
            Close
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto p-5">
          <ErrorBanner message={error} />

          <label className={`${primaryButtonClass} inline-flex cursor-pointer`}>
            {uploading ? 'Uploading…' : 'Upload file'}
            <input
              type="file"
              accept={
                imagesOnly
                  ? 'image/jpeg,image/png,image/webp,image/gif'
                  : 'image/jpeg,image/png,image/webp,image/gif,application/pdf'
              }
              className="sr-only"
              disabled={uploading}
              onChange={(event) => {
                void handleUpload(event.target.files);
                event.target.value = '';
              }}
            />
          </label>

          {loading ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Loading…
            </p>
          ) : assets.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-300 px-4 py-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
              No files yet. Upload one to get started.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {assets.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => {
                    onSelect(asset);
                    onClose();
                  }}
                  className="group overflow-hidden rounded-lg border border-slate-200 text-left transition hover:border-slate-400 dark:border-slate-800 dark:hover:border-slate-600"
                >
                  {asset.mimeType.startsWith('image/') ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={asset.url}
                      alt={asset.originalFilename}
                      className="aspect-square w-full object-cover bg-slate-100 dark:bg-slate-800"
                    />
                  ) : (
                    <div className="flex aspect-square items-center justify-center bg-slate-100 text-xs font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      PDF
                    </div>
                  )}
                  <p className="truncate px-2 py-1.5 text-xs text-slate-600 group-hover:text-slate-900 dark:text-slate-400 dark:group-hover:text-slate-100">
                    {asset.originalFilename}
                  </p>
                </button>
              ))}
            </div>
          )}

          {!loading && assets.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setReloadToken((token) => token + 1);
              }}
              className={secondaryButtonClass}
            >
              Refresh
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
