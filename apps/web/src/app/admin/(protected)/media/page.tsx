'use client';

import { useEffect, useState } from 'react';
import {
  cardClass,
  dangerButtonClass,
  ErrorBanner,
  inputClass,
  PageHeader,
  primaryButtonClass,
  secondaryButtonClass,
} from '@/components/admin/ui';
import { ApiError } from '@/lib/api-client';
import {
  deleteMedia,
  listMedia,
  uploadMedia,
  type AdminMedia,
  type PaginationMeta,
} from '@/lib/admin-api';

type TypeFilter = '' | 'image' | 'document';

export default function AdminMediaPage() {
  const [assets, setAssets] = useState<AdminMedia[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [type, setType] = useState<TypeFilter>('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    listMedia({ page, type, search, limit: 24 })
      .then((result) => {
        if (cancelled) return;
        setAssets(result.data);
        setMeta(result.meta);
        setError(null);
        setLoading(false);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(
          cause instanceof ApiError ? cause.message : 'Could not load media.',
        );
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [page, type, search, reloadToken]);

  function applyFilters(update: () => void) {
    setLoading(true);
    update();
  }

  async function handleUpload(fileList: FileList | null) {
    const file = fileList?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    try {
      await uploadMedia(file);
      setLoading(true);
      setPage(1);
      setReloadToken((token) => token + 1);
    } catch (cause) {
      setError(
        cause instanceof ApiError ? cause.message : 'Upload failed.',
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(asset: AdminMedia) {
    if (!window.confirm(`Delete “${asset.originalFilename}”?`)) {
      return;
    }

    try {
      await deleteMedia(asset.id);
      setLoading(true);
      setReloadToken((token) => token + 1);
    } catch (cause) {
      setError(
        cause instanceof ApiError ? cause.message : 'Delete failed.',
      );
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Media"
        description="Images and PDFs for featured art and inline content."
        action={
          <label className={`${primaryButtonClass} inline-flex cursor-pointer`}>
            {uploading ? 'Uploading…' : 'Upload'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
              className="sr-only"
              disabled={uploading}
              onChange={(event) => {
                void handleUpload(event.target.files);
                event.target.value = '';
              }}
            />
          </label>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { value: '', label: 'All' },
            { value: 'image', label: 'Images' },
            { value: 'document', label: 'Documents' },
          ] as const
        ).map((filter) => (
          <button
            key={filter.value || 'all'}
            type="button"
            onClick={() =>
              applyFilters(() => {
                setType(filter.value);
                setPage(1);
              })
            }
            className={`rounded-lg px-3 py-1.5 text-sm transition ${
              type === filter.value
                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            {filter.label}
          </button>
        ))}

        <input
          className={`${inputClass} ml-auto max-w-xs`}
          placeholder="Search filename"
          value={search}
          onChange={(event) =>
            applyFilters(() => {
              setSearch(event.target.value);
              setPage(1);
            })
          }
        />
      </div>

      <ErrorBanner message={error} />

      {loading ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">Loading…</p>
      ) : assets.length === 0 ? (
        <p
          className={`${cardClass} px-6 py-16 text-center text-sm text-slate-500 dark:text-slate-400`}
        >
          No media matches this view. Upload a file to get started.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {assets.map((asset) => (
            <article key={asset.id} className={`${cardClass} overflow-hidden`}>
              {asset.mimeType.startsWith('image/') ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={asset.url}
                  alt={asset.originalFilename}
                  className="aspect-video w-full object-cover bg-slate-100 dark:bg-slate-800"
                />
              ) : (
                <div className="flex aspect-video items-center justify-center bg-slate-100 text-sm font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  PDF
                </div>
              )}
              <div className="space-y-2 p-3">
                <p
                  className="truncate text-sm font-medium text-slate-900 dark:text-slate-100"
                  title={asset.originalFilename}
                >
                  {asset.originalFilename}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {formatBytes(asset.sizeBytes)}
                  {asset.featuredInPublishedCount > 0 &&
                    ` · featured on ${asset.featuredInPublishedCount} published`}
                </p>
                <div className="flex gap-2">
                  <a
                    href={asset.url}
                    target="_blank"
                    rel="noreferrer"
                    className={secondaryButtonClass}
                  >
                    Open
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleDelete(asset)}
                    className={dangerButtonClass}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() =>
              applyFilters(() => setPage((current) => current - 1))
            }
            className={secondaryButtonClass}
          >
            Previous
          </button>
          <span className="text-sm text-slate-500 dark:text-slate-400">
            Page {meta.page} of {meta.totalPages} · {meta.total} files
          </span>
          <button
            type="button"
            disabled={page >= meta.totalPages}
            onClick={() =>
              applyFilters(() => setPage((current) => current + 1))
            }
            className={secondaryButtonClass}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
