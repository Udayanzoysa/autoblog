import type { ButtonRadius, ButtonStyle, SiteSettings } from './content-api';

/** Map admin button radius enum to a CSS length. */
export function buttonRadiusValue(radius: ButtonRadius): string {
  switch (radius) {
    case 'SHARP':
      return '0.25rem';
    case 'PILL':
      return '9999px';
    case 'ROUNDED':
    default:
      return '0.75rem';
  }
}

/**
 * Admin palette as `--admin-*` tokens. Appearance (light/dark) maps these onto
 * `--bg` / `--text` etc. in CSS so inline styles never block the visitor toggle.
 */
export function settingsToCssVars(
  settings: Pick<
    SiteSettings,
    | 'accentColor'
    | 'backgroundColor'
    | 'surfaceColor'
    | 'textColor'
    | 'mutedTextColor'
    | 'buttonRadius'
    | 'buttonStyle'
  >,
): Record<string, string> {
  return {
    '--admin-bg': settings.backgroundColor,
    '--admin-surface': settings.surfaceColor,
    '--admin-text': settings.textColor,
    '--admin-muted': settings.mutedTextColor,
    '--admin-accent': settings.accentColor,
    '--accent': settings.accentColor,
    '--button-radius': buttonRadiusValue(settings.buttonRadius),
    '--button-style': settings.buttonStyle.toLowerCase(),
  };
}

export function buttonClasses(style: ButtonStyle): string {
  const base =
    'inline-flex items-center justify-center px-4 py-2.5 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]';

  switch (style) {
    case 'OUTLINE':
      return `${base} border border-[var(--accent)] bg-transparent text-[var(--accent-text)] hover:bg-[color-mix(in_srgb,var(--accent)_12%,transparent)]`;
    case 'SOFT':
      return `${base} bg-[color-mix(in_srgb,var(--accent)_18%,transparent)] text-[var(--accent-text)] hover:bg-[color-mix(in_srgb,var(--accent)_28%,transparent)]`;
    case 'SOLID':
    default:
      return `${base} bg-[var(--accent)] text-[var(--on-accent)] hover:brightness-110`;
  }
}
