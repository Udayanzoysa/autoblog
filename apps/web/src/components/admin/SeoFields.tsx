'use client';

import { inputClass, labelClass } from './ui';

export interface SeoFieldValues {
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
}

interface SeoFieldsProps {
  values: SeoFieldValues;
  onChange: (next: SeoFieldValues) => void;
  /** Shown in the SERP preview when meta title is empty. */
  fallbackTitle: string;
  /** Shown in the SERP preview when meta description is empty. */
  fallbackDescription: string;
  /** Path segment under the site origin, e.g. `/blog/my-slug` or `/`. */
  previewPath?: string;
  idPrefix?: string;
}

const TITLE_SOFT_LIMIT = 60;
const DESC_SOFT_LIMIT = 160;

export function SeoFields({
  values,
  onChange,
  fallbackTitle,
  fallbackDescription,
  previewPath = '/',
  idPrefix = 'seo',
}: SeoFieldsProps) {
  const title = values.metaTitle.trim() || fallbackTitle;
  const description = values.metaDescription.trim() || fallbackDescription;
  const siteHost =
    typeof window !== 'undefined'
      ? window.location.host
      : 'yoursite.example';

  return (
    <div className="space-y-4">
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label className={labelClass} htmlFor={`${idPrefix}-title`}>
            SEO title
          </label>
          <CharCount value={values.metaTitle} limit={TITLE_SOFT_LIMIT} />
        </div>
        <input
          id={`${idPrefix}-title`}
          className={inputClass}
          value={values.metaTitle}
          onChange={(event) =>
            onChange({ ...values, metaTitle: event.target.value })
          }
          maxLength={255}
          placeholder={fallbackTitle || 'Defaults to the page title'}
        />
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label className={labelClass} htmlFor={`${idPrefix}-description`}>
            Meta description
          </label>
          <CharCount value={values.metaDescription} limit={DESC_SOFT_LIMIT} />
        </div>
        <textarea
          id={`${idPrefix}-description`}
          className={`${inputClass} min-h-20 resize-y`}
          value={values.metaDescription}
          onChange={(event) =>
            onChange({ ...values, metaDescription: event.target.value })
          }
          maxLength={500}
          placeholder={
            fallbackDescription || 'Defaults to the page summary'
          }
        />
      </div>

      <div>
        <label className={labelClass} htmlFor={`${idPrefix}-keywords`}>
          Keywords
        </label>
        <input
          id={`${idPrefix}-keywords`}
          className={inputClass}
          value={values.metaKeywords}
          onChange={(event) =>
            onChange({ ...values, metaKeywords: event.target.value })
          }
          placeholder="distributed systems, raft, consensus"
        />
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Comma-separated, up to 10. Optional — Google largely ignores this
          tag; useful for other tools.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">
          SERP preview
        </p>
        <p className="truncate text-sm text-emerald-800 dark:text-emerald-400">
          {siteHost}
          {previewPath === '/' ? '' : previewPath}
        </p>
        <p className="mt-1 line-clamp-2 text-lg leading-snug text-blue-700 dark:text-blue-400">
          {title || 'Page title'}
        </p>
        <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
          {description || 'Meta description appears here.'}
        </p>
      </div>
    </div>
  );
}

export function parseKeywordsInput(value: string): string[] {
  return value
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 10);
}

export function formatKeywordsInput(keywords: string[] | undefined): string {
  return (keywords ?? []).join(', ');
}

function CharCount({ value, limit }: { value: string; limit: number }) {
  const length = value.trim().length;
  const over = length > limit;
  return (
    <span
      className={`text-xs ${over ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'}`}
    >
      {length}/{limit}
    </span>
  );
}
