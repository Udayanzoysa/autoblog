'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import {
  approveEditorialDraft,
  getEditorialImage,
  listEditorialDrafts,
  type EditorialDraft,
} from '@/lib/admin-api';
import { ApiError } from '@/lib/api-client';
import { EditorialEditForm } from './EditorialEditForm';
import {
  cardClass,
  ErrorBanner,
  inputClass,
  labelClass,
  PageHeader,
  primaryButtonClass,
  secondaryButtonClass,
} from './ui';

const STATUS_LABELS: Record<EditorialDraft['status'], string> = {
  PENDING_REVIEW: 'Awaiting review',
  APPROVED: 'Scheduled',
  PUBLISHED: 'Published',
  MISSED: 'Missed slot',
};

const colomboDateTime = new Intl.DateTimeFormat('en', {
  timeZone: 'Asia/Colombo',
  dateStyle: 'medium',
  timeStyle: 'short',
});

const colomboDate = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Colombo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

function previewDocument(content: string): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
    <style>body{font:16px/1.65 system-ui,sans-serif;margin:1.25rem;color:#1e293b;overflow-wrap:anywhere}h2,h3{line-height:1.3}table{border-collapse:collapse}th,td{border:1px solid #cbd5e1;padding:.45rem}a{color:#0369a1}@media(prefers-color-scheme:dark){body{color:#e2e8f0}a{color:#7dd3fc}}</style>
    </head><body>${content}</body></html>`;
}

function sourceHref(value: string): string | undefined {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:') return url.href;
  } catch {
    return undefined;
  }
}

function AttachedImage({ draftId, revision }: { draftId: string; revision: number }) {
  const [url, setUrl] = useState<string>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    const controller = new AbortController();
    let objectUrl: string | undefined;
    getEditorialImage(draftId, revision, controller.signal)
      .then((blob) => {
        if (controller.signal.aborted) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : 'Could not load the attached image.');
        }
      });

    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [draftId, revision]);

  return url ? (
    <Image
      src={url}
      alt="Image attached by an editorial reviewer"
      width={720}
      height={480}
      unoptimized
      className="h-auto max-h-96 w-full rounded-lg object-contain"
    />
  ) : (
    <p className="text-sm text-slate-600 dark:text-slate-400">{error ?? 'Loading image…'}</p>
  );
}

function ReviewDetails({
  draft,
  reviewers,
  loading,
  reload,
}: {
  draft: EditorialDraft;
  reviewers: string[];
  loading: boolean;
  reload: (notice: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('08:00');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sentAt = new Map(draft.deliveries.map((delivery) => [delivery.recipient.toLowerCase(), delivery.sentAt]));
  const allEmailsSent = reviewers.length > 0 && reviewers.every((email) => sentAt.has(email.toLowerCase()));
  const canSchedule = draft.status === 'PENDING_REVIEW' || draft.status === 'MISSED';

  async function schedule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!allEmailsSent || !canSchedule || submitting || loading) return;

    const slot = new Date(`${date}T${time}:00+05:30`);
    if (!Number.isFinite(slot.getTime()) || slot.getTime() <= Date.now()) {
      setError('Choose an upcoming 8 AM or 8 PM slot in Asia/Colombo.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await approveEditorialDraft(draft.id, draft.revision, slot.toISOString());
      reload(`Revision ${draft.revision} is scheduled for ${colomboDateTime.format(slot)} in Asia/Colombo.`);
    } catch (cause) {
      const message = cause instanceof ApiError ? cause.message : 'Could not schedule the draft.';
      if (cause instanceof ApiError && cause.statusCode === 409) reload(message);
      else setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section aria-labelledby="editorial-draft-title" className={`${cardClass} min-w-0 space-y-6 p-5`}>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">{STATUS_LABELS[draft.status]} · Revision {draft.revision}</p>
          <h2 id="editorial-draft-title" className="mt-1 text-xl font-semibold text-slate-900 dark:text-slate-100">{draft.title}</h2>
        </div>
        {draft.publishedPostId && (
          <Link href={`/admin/posts/${draft.publishedPostId}`} className={secondaryButtonClass}>View published post</Link>
        )}
        {draft.status !== 'PUBLISHED' && !editing && (
          <button
            type="button"
            className={secondaryButtonClass}
            onClick={() => setEditing(true)}
            disabled={loading || submitting}
          >
            Edit draft
          </button>
        )}
      </header>

      {editing ? (
        <EditorialEditForm draft={draft} loading={loading} cancel={() => setEditing(false)} reload={reload} />
      ) : (
        <>
          <p className="text-sm text-slate-600 dark:text-slate-300">{draft.excerpt}</p>

          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-medium">Slug</dt>
              <dd className="break-all text-slate-600 dark:text-slate-300">{draft.slug}</dd>
            </div>
            {draft.scheduledAt && (
              <div>
                <dt className="font-medium">Publication slot</dt>
                <dd className="text-slate-600 dark:text-slate-300">{colomboDateTime.format(new Date(draft.scheduledAt))} Asia/Colombo</dd>
              </div>
            )}
            <div>
              <dt className="font-medium">SEO title</dt>
              <dd className="text-slate-600 dark:text-slate-300">{draft.metaTitle || 'Uses the article title'}</dd>
            </div>
            <div>
              <dt className="font-medium">SEO description</dt>
              <dd className="text-slate-600 dark:text-slate-300">{draft.metaDescription || 'Uses the article excerpt'}</dd>
            </div>
          </dl>

          <section aria-label="Article preview" className="space-y-3">
            <h3 className="text-sm font-semibold">Article preview</h3>
            {draft.hasImage && <AttachedImage draftId={draft.id} revision={draft.revision} />}
            <iframe
              title="Article content"
              sandbox=""
              srcDoc={previewDocument(draft.content)}
              className="h-96 w-full rounded-lg border border-slate-200 dark:border-slate-800"
            />
          </section>

          <section aria-labelledby="editorial-sources" className="space-y-2 text-sm">
            <h3 id="editorial-sources" className="font-semibold">Research sources</h3>
            {draft.sources.length > 0 ? (
              <ul className="list-disc space-y-1 pl-5">
                {draft.sources.map((source) => {
                  const href = sourceHref(source.url);
                  return (
                    <li key={source.url} className="break-words">
                      {href ? (
                        <a href={href} target="_blank" rel="noreferrer" className="underline underline-offset-2">{source.title || source.url}</a>
                      ) : source.title || source.url}
                    </li>
                  );
                })}
              </ul>
            ) : <p className="text-slate-500 dark:text-slate-400">No sources recorded.</p>}
          </section>

          <section aria-labelledby="editorial-deliveries" className="space-y-2 text-sm">
            <h3 id="editorial-deliveries" className="font-semibold">Review email for revision {draft.revision}</h3>
            {reviewers.length > 0 ? (
              <ul className="space-y-1">
                {reviewers.map((email) => {
                  const timestamp = sentAt.get(email.toLowerCase());
                  return (
                    <li key={email} className="flex flex-wrap justify-between gap-x-4 text-slate-600 dark:text-slate-300">
                      <span className="break-all">{email}</span>
                      <span>{timestamp ? `Sent ${colomboDateTime.format(new Date(timestamp))}` : 'Awaiting delivery'}</span>
                    </li>
                  );
                })}
              </ul>
            ) : <p className="text-slate-500 dark:text-slate-400">No review recipients are configured.</p>}
          </section>

          {canSchedule && (
            <form onSubmit={schedule} className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
              <h3 className="text-sm font-semibold">Schedule publication</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="editorial-date" className={labelClass}>Publication date</label>
                  <input id="editorial-date" type="date" value={date} min={colomboDate.format(new Date())} onChange={(event) => setDate(event.target.value)} className={inputClass} required />
                </div>
                <div>
                  <label htmlFor="editorial-time" className={labelClass}>Time in Asia/Colombo</label>
                  <select id="editorial-time" value={time} onChange={(event) => setTime(event.target.value)} className={inputClass}>
                    <option value="08:00">8:00 AM</option>
                    <option value="20:00">8:00 PM</option>
                  </select>
                </div>
              </div>
              {!allEmailsSent && <p className="text-sm text-slate-500 dark:text-slate-400">Both review emails must be sent before approval.</p>}
              <ErrorBanner message={error} />
              <button type="submit" disabled={!allEmailsSent || submitting || loading} className={primaryButtonClass}>
                {submitting ? 'Scheduling…' : `Approve revision ${draft.revision} and schedule`}
              </button>
            </form>
          )}
        </>
      )}
    </section>
  );
}

export function EditorialQueue({ draftId, invalidLink }: { draftId?: string; invalidLink: boolean }) {
  const [drafts, setDrafts] = useState<EditorialDraft[]>([]);
  const [reviewers, setReviewers] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    listEditorialDrafts(draftId, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setDrafts(result.data);
        setReviewers(result.reviewers);
        setError(null);
        setLoading(false);
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        if (cause instanceof ApiError && (cause.statusCode === 401 || cause.statusCode === 403)) {
          setDrafts([]);
          setReviewers([]);
        }
        setError(cause instanceof ApiError ? cause.message : 'Could not load editorial drafts.');
        setLoading(false);
      });
    return () => controller.abort();
  }, [draftId, reloadToken]);

  function reload(message?: string) {
    setNotice(message ?? null);
    setLoading(true);
    setReloadToken((token) => token + 1);
  }

  const selected = draftId ? drafts.find((draft) => draft.id === draftId) : drafts[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Editorial queue"
        description="Review AI drafts and schedule approved articles for 8 AM or 8 PM in Asia/Colombo."
        action={(
          <div className="flex flex-wrap items-center gap-2">
            {(draftId || invalidLink) && <Link href="/admin/editorial" className={secondaryButtonClass}>All drafts</Link>}
            <button type="button" onClick={() => reload()} disabled={loading} className={secondaryButtonClass}>Refresh drafts</button>
          </div>
        )}
      />
      <ErrorBanner message={error} />
      {notice && <p role="status" className="text-sm text-slate-600 dark:text-slate-300">{notice}</p>}
      {loading && <p role="status" className="text-sm text-slate-500 dark:text-slate-400">Loading drafts…</p>}
      {!loading && !error && drafts.length === 0 && !draftId && !invalidLink && (
        <p className={`${cardClass} p-5 text-sm text-slate-500 dark:text-slate-400`}>No editorial drafts yet.</p>
      )}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(14rem,18rem)_minmax(0,1fr)]">
        {drafts.length > 0 && (
          <nav aria-label="Editorial drafts" className={`${cardClass} max-h-96 overflow-auto p-2 lg:max-h-[70vh]`}>
            {drafts.map((draft) => (
              <Link
                key={draft.id}
                href={`/admin/editorial?draft=${draft.id}`}
                aria-current={selected?.id === draft.id ? 'page' : undefined}
                className={`block rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800 ${selected?.id === draft.id ? 'bg-slate-100 dark:bg-slate-800' : ''}`}
              >
                <span className="block font-medium">{draft.title}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">{STATUS_LABELS[draft.status]} · Revision {draft.revision}</span>
              </Link>
            ))}
          </nav>
        )}
        {invalidLink || (draftId && !loading && !error && !selected) ? (
          <ErrorBanner message="This review link does not match a draft in the queue." />
        ) : selected && (
          <ReviewDetails key={`${selected.id}:${selected.revision}`} draft={selected} reviewers={reviewers} loading={loading || error !== null} reload={reload} />
        )}
      </div>
    </div>
  );
}
