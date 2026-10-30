'use client';

import { useEffect, useState } from 'react';

interface TocItem {
  id: string;
  text: string;
}

export function ArticleToc({ contentSelector }: { contentSelector: string }) {
  const [items, setItems] = useState<TocItem[]>([]);

  useEffect(() => {
    const root = document.querySelector(contentSelector);
    if (!root) {
      return;
    }

    const headings = Array.from(root.querySelectorAll('h2'));
    const next: TocItem[] = headings.map((heading, index) => {
      const id = heading.id || `section-${index + 1}`;
      if (!heading.id) {
        heading.id = id;
      }
      return {
        id,
        text: heading.textContent?.trim() || `Section ${index + 1}`,
      };
    });
    setItems(next);
  }, [contentSelector]);

  if (items.length === 0) {
    return null;
  }

  return (
    <nav aria-label="On this page" className="rounded-[1rem] bg-[var(--surface)] p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
        On this page
      </p>
      <ol className="mt-4 space-y-2 text-sm">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className="text-[var(--muted)] transition hover:text-[var(--accent-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              {item.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
