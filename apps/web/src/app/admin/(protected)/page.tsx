'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '@/components/admin/AuthProvider';
import {
  cardClass,
  ErrorBanner,
  primaryButtonClass,
  secondaryButtonClass,
} from '@/components/admin/ui';
import { listCategories, listMedia, listPosts } from '@/lib/admin-api';

interface Stats {
  published: number;
  drafts: number;
  categories: number;
  media: number;
}

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // `limit: 1` because only the pagination totals are needed.
    Promise.all([
      listPosts({ status: 'PUBLISHED', limit: 1 }),
      listPosts({ status: 'DRAFT', limit: 1 }),
      listCategories(),
      listMedia({ limit: 1 }),
    ])
      .then(([published, drafts, categories, media]) => {
        setStats({
          published: published.meta.total,
          drafts: drafts.meta.total,
          categories: categories.length,
          media: media.meta.total,
        });
      })
      .catch(() => setError('Could not load dashboard statistics.'));
  }, []);

  const cards: { label: string; value: number | null; href: string }[] = [
    { label: 'Published posts', value: stats?.published ?? null, href: '/admin/posts' },
    { label: 'Drafts', value: stats?.drafts ?? null, href: '/admin/posts' },
    { label: 'Categories', value: stats?.categories ?? null, href: '/admin/categories' },
    { label: 'Media files', value: stats?.media ?? null, href: '/admin/media' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Welcome back, {user.name.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Here is where your content stands today.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {user.role === 'SUPER_ADMIN' && (
            <Link href="/admin/settings" className={secondaryButtonClass}>
              Customize Branding &amp; Theme
            </Link>
          )}
          <Link href="/admin/posts/new" className={primaryButtonClass}>
            New post
          </Link>
        </div>
      </div>

      <ErrorBanner message={error} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className={`${cardClass} p-4 transition hover:border-slate-300 dark:hover:border-slate-700`}
          >
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {card.label}
            </p>
            <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-50">
              {card.value ?? '—'}
            </p>
          </Link>
        ))}
      </div>

      {user.role === 'SUPER_ADMIN' && (
        <div className={`${cardClass} flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center`}>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Blog Branding, Colors, Logo &amp; SEO Meta Tags
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Customize your blog title, header logo, favicon, theme presets, custom hex colors, and default SEO meta description.
            </p>
          </div>
          <Link
            href="/admin/settings"
            className={`${primaryButtonClass} shrink-0`}
          >
            Open Branding Studio →
          </Link>
        </div>
      )}
    </div>
  );
}
