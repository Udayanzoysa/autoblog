'use client';

import { use, useEffect, useState } from 'react';
import { PostEditorForm } from '@/components/admin/PostEditorForm';
import { ErrorBanner } from '@/components/admin/ui';
import { ApiError } from '@/lib/api-client';
import {
  getPost,
  listCategories,
  type AdminCategory,
  type AdminPost,
} from '@/lib/admin-api';

export default function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [post, setPost] = useState<AdminPost | null>(null);
  const [categories, setCategories] = useState<AdminCategory[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([getPost(id), listCategories()])
      .then(([loadedPost, loadedCategories]) => {
        setPost(loadedPost);
        setCategories(loadedCategories);
      })
      .catch((cause) => {
        setError(
          cause instanceof ApiError ? cause.message : 'Could not load the post.',
        );
      });
  }, [id]);

  if (error) {
    return <ErrorBanner message={error} />;
  }

  if (!post || !categories) {
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400">Loading…</p>
    );
  }

  // Remounts if the id changes so the editor picks up the new content.
  return <PostEditorForm key={post.id} post={post} categories={categories} />;
}
