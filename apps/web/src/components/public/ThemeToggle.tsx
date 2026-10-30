'use client';

import { useEffect, useState } from 'react';

export const APPEARANCE_STORAGE_KEY = 'td-appearance';

type Appearance = 'light' | 'dark';

function resolveAppearance(
  stored: string | null,
  adminMode: 'DARK' | 'LIGHT' | 'SYSTEM',
): Appearance {
  if (stored === 'light' || stored === 'dark') {
    return stored;
  }
  if (adminMode === 'LIGHT') {
    return 'light';
  }
  if (adminMode === 'DARK') {
    return 'dark';
  }
  if (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: light)').matches
  ) {
    return 'light';
  }
  return 'dark';
}

function applyAppearance(appearance: Appearance) {
  document.documentElement.dataset.appearance = appearance;
  document.documentElement.style.colorScheme = appearance;
}

export function ThemeToggle({
  themeMode,
}: {
  themeMode: 'DARK' | 'LIGHT' | 'SYSTEM';
}) {
  const [appearance, setAppearance] = useState<Appearance>('dark');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const next = resolveAppearance(
      localStorage.getItem(APPEARANCE_STORAGE_KEY),
      themeMode,
    );
    setAppearance(next);
    applyAppearance(next);
    setReady(true);

    if (themeMode !== 'SYSTEM') {
      return;
    }

    const media = window.matchMedia('(prefers-color-scheme: light)');
    const onChange = () => {
      if (localStorage.getItem(APPEARANCE_STORAGE_KEY)) {
        return;
      }
      const systemNext: Appearance = media.matches ? 'light' : 'dark';
      setAppearance(systemNext);
      applyAppearance(systemNext);
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [themeMode]);

  function toggle() {
    const next: Appearance = appearance === 'dark' ? 'light' : 'dark';
    setAppearance(next);
    localStorage.setItem(APPEARANCE_STORAGE_KEY, next);
    applyAppearance(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="inline-flex size-10 items-center justify-center rounded-[var(--button-radius)] border border-[color-mix(in_srgb,var(--text)_14%,transparent)] text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
      aria-label={
        appearance === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
      }
      aria-pressed={appearance === 'dark'}
      title={appearance === 'dark' ? 'Light mode' : 'Dark mode'}
      suppressHydrationWarning
    >
      <span className={ready ? undefined : 'opacity-0'} aria-hidden={!ready}>
        {appearance === 'dark' ? <MoonIcon /> : <SunIcon />}
      </span>
    </button>
  );
}

/** Inline boot so the first paint respects localStorage before React hydrates. */
export function ThemeBootScript({
  themeMode,
}: {
  themeMode: 'DARK' | 'LIGHT' | 'SYSTEM';
}) {
  const script = `
(function(){
  try {
    var stored = localStorage.getItem('${APPEARANCE_STORAGE_KEY}');
    var mode = ${JSON.stringify(themeMode)};
    var appearance = 'dark';
    if (stored === 'light' || stored === 'dark') appearance = stored;
    else if (mode === 'LIGHT') appearance = 'light';
    else if (mode === 'DARK') appearance = 'dark';
    else if (window.matchMedia('(prefers-color-scheme: light)').matches) appearance = 'light';
    var root = document.documentElement;
    root.dataset.appearance = appearance;
    root.style.colorScheme = appearance;
  } catch (e) {}
})();`;

  return (
    <script
      // Must run before paint to avoid a flash of the wrong theme.
      dangerouslySetInnerHTML={{ __html: script }}
    />
  );
}

function MoonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M21 14.5A8.5 8.5 0 0 1 9.5 3 7 7 0 1 0 21 14.5Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}
