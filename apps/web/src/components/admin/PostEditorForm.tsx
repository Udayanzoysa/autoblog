'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Link from 'next/link';
import { MediaPicker } from './MediaPicker';
import { RichTextEditor } from './RichTextEditor';
import {
  formatKeywordsInput,
  parseKeywordsInput,
  SeoFields,
} from './SeoFields';
import {
  cardClass,
  dangerButtonClass,
  ErrorBanner,
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
  StatusBadge,
} from './ui';
import { ApiError } from '@/lib/api-client';
import {
  createPost,
  deletePost,
  publishPost,
  unpublishPost,
  updatePost,
  type AdminCategory,
  type AdminMedia,
  type AdminPost,
  type PostStatus,
} from '@/lib/admin-api';

interface PostEditorFormProps {
  /** Absent when creating a new post. */
  post?: AdminPost;
  categories: AdminCategory[];
}

type BusyAction = 'save' | 'publish' | 'unpublish' | 'delete';

export function PostEditorForm({ post, categories }: PostEditorFormProps) {
  const router = useRouter();

  const [postId, setPostId] = useState<string | null>(post?.id ?? null);
  const [status, setStatus] = useState<PostStatus>(post?.status ?? 'DRAFT');
  const [title, setTitle] = useState(post?.title ?? '');
  const [slug, setSlug] = useState(post?.slug ?? '');
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? '');
  const [metaTitle, setMetaTitle] = useState(post?.metaTitle ?? '');
  const [metaDescription, setMetaDescription] = useState(
    post?.metaDescription ?? '',
  );
  const [metaKeywords, setMetaKeywords] = useState(
    formatKeywordsInput(post?.metaKeywords),
  );
  const [content, setContent] = useState(post?.content ?? '');
  const [categoryIds, setCategoryIds] = useState<string[]>(
    post?.categories.map((category) => category.id) ?? [],
  );
  const [featuredImageId, setFeaturedImageId] = useState<string | null>(
    post?.featuredImageId ?? null,
  );
  const [featuredImageUrl, setFeaturedImageUrl] = useState<string | null>(
    post?.featuredImageUrl ?? null,
  );
  const [pickerOpen, setPickerOpen] = useState(false);

  const [busy, setBusy] = useState<BusyAction | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function toggleCategory(id: string) {
    setCategoryIds((current) =>
      current.includes(id)
        ? current.filter((value) => value !== id)
        : [...current, id],
    );
  }

  /** Creates on first save, then updates. Returns the post id. */
  async function persist(): Promise<string> {
    const payload = {
      title: title.trim(),
      ...(slug.trim() ? { slug: slug.trim() } : {}),
      excerpt: excerpt.trim(),
      content,
      categoryIds,
      featuredImageId,
      ...(metaTitle.trim() ? { metaTitle: metaTitle.trim() } : {}),
      ...(metaDescription.trim()
        ? { metaDescription: metaDescription.trim() }
        : {}),
      metaKeywords: parseKeywordsInput(metaKeywords),
    };

    if (postId) {
      const updated = await updatePost(postId, payload);
      setStatus(updated.status);
      setSlug(updated.slug);
      setFeaturedImageId(updated.featuredImageId);
      setFeaturedImageUrl(updated.featuredImageUrl);
      return updated.id;
    }

    const created = await createPost(payload);
    setPostId(created.id);
    setStatus(created.status);
    setSlug(created.slug);
    setFeaturedImageId(created.featuredImageId);
    setFeaturedImageUrl(created.featuredImageUrl);
    // Keeps the URL in sync so a refresh loads the saved post.
    router.replace(`/admin/posts/${created.id}`);
    return created.id;
  }

  function selectFeatured(asset: AdminMedia) {
    setFeaturedImageId(asset.id);
    setFeaturedImageUrl(asset.url);
  }

  function clearFeatured() {
    setFeaturedImageId(null);
    setFeaturedImageUrl(null);
  }

  function validate(): string | null {
    if (title.trim().length < 3) {
      return 'Title must be at least 3 characters.';
    }
    if (!excerpt.trim()) {
      return 'An excerpt is required.';
    }
    if (isContentEmpty(content)) {
      return 'Content cannot be empty.';
    }
    return null;
  }

  async function run(action: BusyAction, task: () => Promise<void>) {
    setBusy(action);
    setError(null);
    setNotice(null);

    try {
      await task();
    } catch (cause) {
      setError(
        cause instanceof ApiError
          ? cause.message
          : 'Something went wrong. Please try again.',
      );
    } finally {
      setBusy(null);
    }
  }

  function handleSave() {
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }

    void run('save', async () => {
      await persist();
      setNotice('Saved.');
    });
  }

  function handlePublish() {
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    if (categoryIds.length === 0) {
      setError('Select at least one category before publishing.');
      return;
    }

    void run('publish', async () => {
      const id = await persist();
      const published = await publishPost(id);
      setStatus(published.status);
      setNotice('Published.');
      router.refresh();
    });
  }

  function handleUnpublish() {
    if (!postId) return;

    void run('unpublish', async () => {
      const updated = await unpublishPost(postId);
      setStatus(updated.status);
      setNotice('Moved back to draft.');
      router.refresh();
    });
  }

  function handleDelete() {
    if (!postId) return;
    if (!window.confirm('Delete this post? This cannot be undone.')) return;

    void run('delete', async () => {
      await deletePost(postId);
      router.push('/admin/posts');
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            {postId ? 'Edit post' : 'New post'}
          </h1>
          <StatusBadge status={status} />
        </div>

        <div className="flex flex-wrap gap-2">
          {status === 'PUBLISHED' && (
            <Link
              href={`/blog/${slug}`}
              target="_blank"
              className={secondaryButtonClass}
            >
              View
            </Link>
          )}
          <button
            type="button"
            onClick={handleSave}
            disabled={busy !== null}
            className={secondaryButtonClass}
          >
            {busy === 'save' ? 'Saving…' : 'Save'}
          </button>
          {status === 'PUBLISHED' ? (
            <button
              type="button"
              onClick={handleUnpublish}
              disabled={busy !== null}
              className={secondaryButtonClass}
            >
              {busy === 'unpublish' ? 'Working…' : 'Unpublish'}
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePublish}
              disabled={busy !== null}
              className={primaryButtonClass}
            >
              {busy === 'publish' ? 'Publishing…' : 'Publish'}
            </button>
          )}
          {postId && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={busy !== null}
              className={dangerButtonClass}
            >
              Delete
            </button>
          )}
        </div>
      </div>

      <ErrorBanner message={error} />
      {notice && (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
          {notice}
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-[1fr_20rem]">
        <div className="space-y-4">
          <div>
            <label className={labelClass} htmlFor="post-title">
              Title
            </label>
            <input
              id="post-title"
              className={inputClass}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={500}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="post-excerpt">
              Excerpt
            </label>
            <textarea
              id="post-excerpt"
              className={`${inputClass} min-h-20 resize-y`}
              value={excerpt}
              onChange={(event) => setExcerpt(event.target.value)}
              maxLength={1000}
            />
          </div>

          <div>
            <span className={labelClass}>Content</span>
            <RichTextEditor initialContent={content} onChange={setContent} />
          </div>
        </div>

        <aside className="space-y-4">
          <section className={`${cardClass} space-y-3 p-4`}>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Categories
            </h2>
            {categories.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No categories yet.{' '}
                <Link href="/admin/categories" className="underline">
                  Create one
                </Link>{' '}
                before publishing.
              </p>
            ) : (
              <div className="space-y-2">
                {categories.map((category) => (
                  <label
                    key={category.id}
                    className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300"
                  >
                    <input
                      type="checkbox"
                      checked={categoryIds.includes(category.id)}
                      onChange={() => toggleCategory(category.id)}
                      className="size-4 rounded border-slate-300 dark:border-slate-700"
                    />
                    {category.name}
                  </label>
                ))}
              </div>
            )}
          </section>

          <section className={`${cardClass} space-y-3 p-4`}>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Featured image
            </h2>
            {featuredImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={featuredImageUrl}
                alt=""
                className="aspect-video w-full rounded-lg object-cover bg-slate-100 dark:bg-slate-800"
              />
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No featured image selected.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className={secondaryButtonClass}
              >
                {featuredImageUrl ? 'Change' : 'Choose'}
              </button>
              {featuredImageUrl && (
                <button
                  type="button"
                  onClick={clearFeatured}
                  className={dangerButtonClass}
                >
                  Remove
                </button>
              )}
            </div>
          </section>

          <section className={`${cardClass} space-y-3 p-4`}>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              SEO
            </h2>

            <div>
              <label className={labelClass} htmlFor="post-slug">
                Slug
              </label>
              <input
                id="post-slug"
                className={inputClass}
                value={slug}
                onChange={(event) => setSlug(event.target.value)}
                placeholder="Generated from the title"
              />
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Changing the slug keeps the old URL as a 301 redirect.
              </p>
            </div>

            <SeoFields
              idPrefix="post-seo"
              values={{ metaTitle, metaDescription, metaKeywords }}
              onChange={(seo) => {
                setMetaTitle(seo.metaTitle);
                setMetaDescription(seo.metaDescription);
                setMetaKeywords(seo.metaKeywords);
              }}
              fallbackTitle={title || 'Post title'}
              fallbackDescription={excerpt || 'Post excerpt'}
              previewPath={slug.trim() ? `/blog/${slug.trim()}` : '/blog/…'}
            />
          </section>
        </aside>
      </div>

      {pickerOpen && (
        <MediaPicker
          imagesOnly
          onClose={() => setPickerOpen(false)}
          onSelect={selectFeatured}
        />
      )}
    </div>
  );
}

/** TipTap represents an empty document as `<p></p>`. */
function isContentEmpty(html: string): boolean {
  return html.replace(/<[^>]*>/g, '').trim().length === 0;
}
