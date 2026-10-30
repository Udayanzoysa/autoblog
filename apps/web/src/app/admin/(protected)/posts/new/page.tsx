'use client';

import { useEffect, useState } from 'react';
import { PostEditorForm } from '@/components/admin/PostEditorForm';
import { ErrorBanner } from '@/components/admin/ui';
import { listCategories, type AdminCategory } from '@/lib/admin-api';

export default function NewPostPage() {
  const [categories, setCategories] = useState<AdminCategory[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listCategories()
      .then(setCategories)
      .catch(() => setError('Could not load categories.'));
  }, []);

  if (error) {
    return <ErrorBanner message={error} />;
  }

  if (!categories) {
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400">Loading…</p>
    );
  }

  return <PostEditorForm categories={categories} />;
}
