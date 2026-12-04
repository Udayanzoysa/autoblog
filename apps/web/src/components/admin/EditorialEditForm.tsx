'use client';

import { useState, type FormEvent } from 'react';
import { editEditorialDraft, type EditorialDraft } from '@/lib/admin-api';
import { ApiError } from '@/lib/api-client';
import { ErrorBanner, inputClass, labelClass, primaryButtonClass, secondaryButtonClass } from './ui';

const EDIT_FIELDS = [
  { name: 'title', label: 'Article title', minLength: 5, maxLength: 160 },
  { name: 'slug', label: 'Slug', minLength: 3, maxLength: 160 },
  { name: 'excerpt', label: 'Excerpt', minLength: 20, maxLength: 500, rows: 3 },
  { name: 'content', label: 'Article HTML', minLength: 200, maxLength: 60_000, rows: 12 },
  { name: 'metaTitle', label: 'SEO title', minLength: 5, maxLength: 100 },
  { name: 'metaDescription', label: 'SEO description', minLength: 20, maxLength: 200, rows: 3 },
] as const;

export function EditorialEditForm({
  draft,
  loading,
  cancel,
  reload,
}: {
  draft: EditorialDraft;
  loading: boolean;
  cancel: () => void;
  reload: (notice: string) => void;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || loading) return;

    const fields = new FormData(event.currentTarget);
    function value(name: string): string {
      return String(fields.get(name) ?? '').trim();
    }

    setError(null);
    setSaving(true);
    try {
      await editEditorialDraft(draft.id, {
        revision: draft.revision,
        title: value('title'),
        slug: value('slug'),
        excerpt: value('excerpt'),
        content: value('content'),
        metaTitle: value('metaTitle'),
        metaDescription: value('metaDescription'),
      });
      cancel();
      reload('Saved a new revision for email review.');
    } catch (cause) {
      const message = cause instanceof ApiError ? cause.message : 'Could not save the draft.';
      setError(message);
      if (cause instanceof ApiError && cause.statusCode === 409) reload(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-4 border-t border-slate-200 pt-4 dark:border-slate-800">
      <p className="text-sm text-slate-600 dark:text-slate-300">Saving creates a new revision and sends it to both reviewers.</p>
      {draft.status === 'APPROVED' && <p className="text-sm text-slate-600 dark:text-slate-300">Saving clears the current publication slot.</p>}
      {EDIT_FIELDS.map((field) => {
        const { name, label } = field;
        const props = {
          id: `edit-editorial-${name}`,
          name,
          defaultValue: draft[name],
          required: true,
          minLength: field.minLength,
          maxLength: field.maxLength,
          className: inputClass,
        };
        return (
          <div key={name}>
            <label htmlFor={props.id} className={labelClass}>{label}</label>
            {'rows' in field ? <textarea {...props} rows={field.rows} /> : (
              <input {...props} pattern={name === 'slug' ? '[a-z0-9]+(?:-[a-z0-9]+)*' : undefined} />
            )}
          </div>
        );
      })}
      <ErrorBanner message={error} />
      <div className="flex flex-wrap gap-3">
        <button type="submit" className={primaryButtonClass} disabled={saving || loading}>{saving ? 'Saving…' : 'Save new revision'}</button>
        <button type="button" className={secondaryButtonClass} onClick={cancel} disabled={saving}>Cancel</button>
      </div>
    </form>
  );
}
