'use client';

import { useEffect, useState } from 'react';
import {
  formatKeywordsInput,
  parseKeywordsInput,
  SeoFields,
} from '@/components/admin/SeoFields';
import {
  cardClass,
  dangerButtonClass,
  ErrorBanner,
  inputClass,
  labelClass,
  PageHeader,
  primaryButtonClass,
  secondaryButtonClass,
} from '@/components/admin/ui';
import { ApiError } from '@/lib/api-client';
import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
  type AdminCategory,
} from '@/lib/admin-api';

interface FormState {
  name: string;
  slug: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
}

const EMPTY_FORM: FormState = {
  name: '',
  slug: '',
  description: '',
  metaTitle: '',
  metaDescription: '',
  metaKeywords: '',
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [reloadToken, setReloadToken] = useState(0);
  const reload = () => setReloadToken((token) => token + 1);

  useEffect(() => {
    let cancelled = false;

    listCategories()
      .then((result) => {
        if (cancelled) return;
        setCategories(result);
        setError(null);
        setLoading(false);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(messageOf(cause));
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  function startEdit(category: AdminCategory) {
    setEditingId(category.id);
    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description ?? '',
      metaTitle: category.metaTitle ?? '',
      metaDescription: category.metaDescription ?? '',
      metaKeywords: formatKeywordsInput(category.metaKeywords),
    });
    setError(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      name: form.name.trim(),
      ...(form.slug.trim() ? { slug: form.slug.trim() } : {}),
      description: form.description.trim() || null,
      metaTitle: form.metaTitle.trim() || null,
      metaDescription: form.metaDescription.trim() || null,
      metaKeywords: parseKeywordsInput(form.metaKeywords),
    };

    try {
      if (editingId) {
        await updateCategory(editingId, payload);
      } else {
        await createCategory(payload);
      }
      cancelEdit();
      reload();
    } catch (cause) {
      setError(messageOf(cause));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(category: AdminCategory) {
    if (!window.confirm(`Delete the category “${category.name}”?`)) {
      return;
    }

    try {
      await deleteCategory(category.id);
      if (editingId === category.id) cancelEdit();
      reload();
    } catch (cause) {
      setError(messageOf(cause));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories"
        description="Posts need at least one category before they can be published."
      />

      <ErrorBanner message={error} />

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className={`${cardClass} overflow-hidden`}>
          {loading ? (
            <p className="p-6 text-sm text-slate-500 dark:text-slate-400">
              Loading…
            </p>
          ) : categories.length === 0 ? (
            <p className="p-6 text-sm text-slate-500 dark:text-slate-400">
              No categories yet. Create the first one on the right.
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Slug</th>
                  <th className="px-4 py-3 font-medium">Published</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr
                    key={category.id}
                    className="border-b border-slate-100 last:border-0 dark:border-slate-800"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900 dark:text-slate-100">
                        {category.name}
                      </p>
                      {category.description && (
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {category.description}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500 dark:text-slate-400">
                      {category.slug}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                      {category.publishedPostCount}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(category)}
                          className={secondaryButtonClass}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(category)}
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

        <form onSubmit={handleSubmit} className={`${cardClass} space-y-4 p-5`}>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {editingId ? 'Edit category' : 'New category'}
          </h2>

          <div>
            <label className={labelClass} htmlFor="category-name">
              Name
            </label>
            <input
              id="category-name"
              className={inputClass}
              value={form.name}
              onChange={(event) =>
                setForm({ ...form, name: event.target.value })
              }
              required
              maxLength={100}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="category-slug">
              Slug
            </label>
            <input
              id="category-slug"
              className={inputClass}
              value={form.slug}
              onChange={(event) =>
                setForm({ ...form, slug: event.target.value })
              }
              placeholder="Generated from the name"
            />
            <p className="mt-1 text-xs text-slate-500">
              Changing the slug keeps the old URL as a 301 redirect.
            </p>
          </div>

          <div>
            <label className={labelClass} htmlFor="category-description">
              Description
            </label>
            <textarea
              id="category-description"
              className={`${inputClass} min-h-24 resize-y`}
              value={form.description}
              onChange={(event) =>
                setForm({ ...form, description: event.target.value })
              }
              maxLength={500}
            />
          </div>

          <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
            <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
              SEO
            </h3>
            <SeoFields
              idPrefix="category-seo"
              values={{
                metaTitle: form.metaTitle,
                metaDescription: form.metaDescription,
                metaKeywords: form.metaKeywords,
              }}
              onChange={(seo) => setForm({ ...form, ...seo })}
              fallbackTitle={form.name || 'Category name'}
              fallbackDescription={form.description || 'Category description'}
              previewPath={
                form.slug.trim()
                  ? `/category/${form.slug.trim()}`
                  : '/category/…'
              }
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className={primaryButtonClass}
            >
              {saving ? 'Saving…' : editingId ? 'Save changes' : 'Create'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className={secondaryButtonClass}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

function messageOf(cause: unknown): string {
  if (cause instanceof ApiError) {
    return cause.message;
  }
  return 'Something went wrong. Please try again.';
}
