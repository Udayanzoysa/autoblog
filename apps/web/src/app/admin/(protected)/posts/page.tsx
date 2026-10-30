'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  cardClass,
  dangerButtonClass,
  ErrorBanner,
  inputClass,
  PageHeader,
  primaryButtonClass,
  secondaryButtonClass,
  StatusBadge,
} from '@/components/admin/ui';
import { ApiError } from '@/lib/api-client';
import {
  deletePost,
  listPosts,
  publishPost,
  unpublishPost,
  type AdminPost,
  type PaginationMeta,
  type PostStatus,
} from '@/lib/admin-api';

const STATUS_FILTERS: { value: PostStatus | ''; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'DRAFT', label: 'Drafts' },
  { value: 'PUBLISHED', label: 'Published' },
  { value: 'ARCHIVED', label: 'Archived' },
];

export default function AdminPostsPage() {
  const [posts, setPosts] = useState<AdminPost[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [status, setStatus] = useState<PostStatus | ''>('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Bumped after every mutation to re-run the load effect.
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    listPosts({ page, status, search, limit: 20 })
      .then((result) => {
        if (cancelled) return;
        setPosts(result.data);
        setMeta(result.meta);
        setError(null);
        setLoading(false);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(
          cause instanceof ApiError ? cause.message : 'Could not load posts.',
        );
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [page, status, search, reloadToken]);

  function applyFilters(update: () => void) {
    setLoading(true);
    update();
  }

  async function act(task: () => Promise<unknown>) {
    try {
      await task();
      setLoading(true);
      setReloadToken((token) => token + 1);
    } catch (cause) {
      setError(
        cause instanceof ApiError ? cause.message : 'The action failed.',
      );
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Posts"
        description="Drafts stay private until published."
        action={
          <Link href="/admin/posts/new" className={primaryButtonClass}>
            New post
          </Link>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        {STATUS_FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() =>
              applyFilters(() => {
                setStatus(filter.value);
                setPage(1);
              })
            }
            className={`rounded-lg px-3 py-1.5 text-sm transition ${
              status === filter.value
                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            {filter.label}
          </button>
        ))}

        <input
          className={`${inputClass} ml-auto max-w-xs`}
          placeholder="Search title or excerpt"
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

      <div className={`${cardClass} overflow-hidden`}>
        {loading ? (
          <p className="p-6 text-sm text-slate-500 dark:text-slate-400">
            Loading…
          </p>
        ) : posts.length === 0 ? (
          <p className="p-6 text-sm text-slate-500 dark:text-slate-400">
            No posts match this view.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Categories</th>
                <th className="px-4 py-3 font-medium">Updated</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr
                  key={post.id}
                  className="border-b border-slate-100 last:border-0 dark:border-slate-800"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/posts/${post.id}`}
                      className="font-medium text-slate-900 hover:underline dark:text-slate-100"
                    >
                      {post.title}
                    </Link>
                    <p className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                      {post.slug}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={post.status} />
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                    {post.categories.map((c) => c.name).join(', ') || '—'}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                    {new Date(post.updatedAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      {post.status === 'PUBLISHED' ? (
                        <button
                          type="button"
                          onClick={() => void act(() => unpublishPost(post.id))}
                          className={secondaryButtonClass}
                        >
                          Unpublish
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void act(() => publishPost(post.id))}
                          className={secondaryButtonClass}
                        >
                          Publish
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Delete “${post.title}”?`)) {
                            void act(() => deletePost(post.id));
                          }
                        }}
                        className={dangerButtonClass}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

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
            Page {meta.page} of {meta.totalPages} · {meta.total} posts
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
