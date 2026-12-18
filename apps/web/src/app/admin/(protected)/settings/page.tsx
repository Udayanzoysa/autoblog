'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { MediaPicker } from '@/components/admin/MediaPicker';
import { useAuth } from '@/components/admin/AuthProvider';
import {
  formatKeywordsInput,
  parseKeywordsInput,
  SeoFields,
} from '@/components/admin/SeoFields';
import {
  cardClass,
  ErrorBanner,
  inputClass,
  labelClass,
  PageHeader,
  primaryButtonClass,
  secondaryButtonClass,
} from '@/components/admin/ui';
import { ApiError } from '@/lib/api-client';
import {
  getAdminSettings,
  updateAdminSettings,
  uploadMedia,
  type ButtonRadius,
  type ButtonStyle,
  type SiteSettings,
  type ThemeMode,
} from '@/lib/admin-api';

type FormState = Omit<
  SiteSettings,
  'id' | 'logoUrl' | 'faviconUrl' | 'ogImageUrl' | 'updatedAt' | 'metaKeywords'
> & {
  logoUrl: string | null;
  faviconUrl: string | null;
  ogImageUrl: string | null;
  metaTitle: string;
  metaDescription: string;
  metaKeywordsText: string;
};

type SettingsTab = 'branding' | 'theme' | 'seo' | 'widgets';

interface ThemePreset {
  id: string;
  name: string;
  description: string;
  themeMode: ThemeMode;
  accentColor: string;
  backgroundColor: string;
  surfaceColor: string;
  textColor: string;
  mutedTextColor: string;
  buttonStyle: ButtonStyle;
  buttonRadius: ButtonRadius;
}

const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'emerald-wealth',
    name: 'Emerald Wealth (Dark)',
    description: 'Deep slate with prosperous emerald accents — classic personal finance.',
    themeMode: 'DARK',
    accentColor: '#34d399',
    backgroundColor: '#090d11',
    surfaceColor: '#111820',
    textColor: '#f1f5f9',
    mutedTextColor: '#94a3b8',
    buttonStyle: 'SOLID',
    buttonRadius: 'ROUNDED',
  },
  {
    id: 'lavender-midnight',
    name: 'Lavender Midnight (Dark)',
    description: 'Near-black editorial canvas with soft lavender highlights.',
    themeMode: 'DARK',
    accentColor: '#b4b0ff',
    backgroundColor: '#0a0b10',
    surfaceColor: '#12141c',
    textColor: '#f4f4f5',
    mutedTextColor: '#a1a1aa',
    buttonStyle: 'SOLID',
    buttonRadius: 'ROUNDED',
  },
  {
    id: 'sovereign-gold',
    name: 'Sovereign Gold (Dark)',
    description: 'Warm charcoal with institutional gold accents for wealth & investing.',
    themeMode: 'DARK',
    accentColor: '#f59e0b',
    backgroundColor: '#0c0b09',
    surfaceColor: '#171512',
    textColor: '#fafaf9',
    mutedTextColor: '#a8a29e',
    buttonStyle: 'SOLID',
    buttonRadius: 'SHARP',
  },
  {
    id: 'wall-street-paper',
    name: 'Wall Street Paper (Light)',
    description: 'Crisp warm ivory surface with deep navy ink for daytime reading.',
    themeMode: 'LIGHT',
    accentColor: '#0f766e',
    backgroundColor: '#faf8f5',
    surfaceColor: '#ffffff',
    textColor: '#0f172a',
    mutedTextColor: '#475569',
    buttonStyle: 'SOLID',
    buttonRadius: 'ROUNDED',
  },
  {
    id: 'nordic-fintech',
    name: 'Nordic Fintech (Light)',
    description: 'Clean white minimalist layout with electric cobalt blue.',
    themeMode: 'LIGHT',
    accentColor: '#2563eb',
    backgroundColor: '#f8fafc',
    surfaceColor: '#ffffff',
    textColor: '#0f172a',
    mutedTextColor: '#64748b',
    buttonStyle: 'PILL' as unknown as ButtonStyle,
    buttonRadius: 'PILL',
  },
  {
    id: 'royal-ocean',
    name: 'Oceanic Capital (Dark)',
    description: 'Deep navy ledger aesthetic with cyan highlights.',
    themeMode: 'DARK',
    accentColor: '#38bdf8',
    backgroundColor: '#070e1a',
    surfaceColor: '#0f1b2d',
    textColor: '#f0f9ff',
    mutedTextColor: '#94a3b8',
    buttonStyle: 'OUTLINE',
    buttonRadius: 'ROUNDED',
  },
];

// Fix Nordic Fintech buttonStyle preset value
THEME_PRESETS[4].buttonStyle = 'SOLID';

export default function AdminSettingsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<SettingsTab>('branding');
  const [form, setForm] = useState<FormState | null>(null);
  const savedRestriction = useRef(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingSlot, setUploadingSlot] = useState<'logo' | 'favicon' | 'og' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [picker, setPicker] = useState<'logo' | 'favicon' | 'og' | null>(null);
  const [tagsText, setTagsText] = useState('');
  const [socialText, setSocialText] = useState('');

  useEffect(() => {
    let cancelled = false;

    getAdminSettings()
      .then((settings) => {
        if (cancelled) return;
        savedRestriction.current = settings.restrictSouthAsia ?? false;
        setForm(toForm(settings));
        setTagsText(settings.trendingTags.join(', '));
        setSocialText(
          settings.socialLinks
            .map((link) => `${link.label}|${link.url}`)
            .join('\n'),
        );
        setError(null);
        setLoading(false);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(
          cause instanceof ApiError
            ? cause.message
            : 'Could not load site settings.',
        );
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (user.role !== 'SUPER_ADMIN') {
    return (
      <p className="text-sm text-slate-500">
        Only Super Admins can customize blog branding, colors, and SEO settings.
      </p>
    );
  }

  if (loading || !form) {
    return <p className="text-sm text-slate-500">Loading customization studio…</p>;
  }

  function patch<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => (current ? { ...current, [key]: value } : current));
    setSaved(false);
  }

  function applyThemePreset(preset: ThemePreset) {
    setForm((current) =>
      current
        ? {
            ...current,
            themeMode: preset.themeMode,
            accentColor: preset.accentColor,
            backgroundColor: preset.backgroundColor,
            surfaceColor: preset.surfaceColor,
            textColor: preset.textColor,
            mutedTextColor: preset.mutedTextColor,
            buttonStyle: preset.buttonStyle,
            buttonRadius: preset.buttonRadius,
          }
        : current,
    );
    setSaved(false);
  }

  async function handleDirectUpload(
    slot: 'logo' | 'favicon' | 'og',
    fileList: FileList | null,
  ) {
    const file = fileList?.[0];
    if (!file) return;

    setUploadingSlot(slot);
    setError(null);
    try {
      const asset = await uploadMedia(file);
      if (slot === 'logo') {
        patch('logoMediaId', asset.id);
        patch('logoUrl', asset.url);
      } else if (slot === 'favicon') {
        patch('faviconMediaId', asset.id);
        patch('faviconUrl', asset.url);
      } else {
        patch('ogImageMediaId', asset.id);
        patch('ogImageUrl', asset.url);
      }
    } catch (cause) {
      setError(
        cause instanceof ApiError ? cause.message : 'Image upload failed.',
      );
    } finally {
      setUploadingSlot(null);
    }
  }

  async function handleSave() {
    if (!form) return;

    const trendingTags = tagsText
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);

    const socialLinks = socialText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [label, ...rest] = line.split('|');
        return { label: label.trim(), url: rest.join('|').trim() };
      })
      .filter((link) => link.label && link.url);

    setSaving(true);
    setError(null);
    setSaved(false);

    try {
      const updated = await updateAdminSettings({
        siteName: form.siteName,
        tagline: form.tagline,
        logoMediaId: form.logoMediaId,
        faviconMediaId: form.faviconMediaId,
        ogImageMediaId: form.ogImageMediaId,
        metaTitle: form.metaTitle.trim() || null,
        metaDescription: form.metaDescription.trim() || null,
        metaKeywords: parseKeywordsInput(form.metaKeywordsText),
        themeMode: form.themeMode,
        accentColor: form.accentColor,
        backgroundColor: form.backgroundColor,
        surfaceColor: form.surfaceColor,
        textColor: form.textColor,
        mutedTextColor: form.mutedTextColor,
        buttonStyle: form.buttonStyle,
        buttonRadius: form.buttonRadius,
        newsletterTitle: form.newsletterTitle,
        newsletterBlurb: form.newsletterBlurb,
        trendingTags,
        partnerTitle: form.partnerTitle,
        partnerBody: form.partnerBody,
        partnerCta: form.partnerCta,
        partnerUrl: form.partnerUrl,
        footerBlurb: form.footerBlurb,
        socialLinks,
        showNewsletter: form.showNewsletter,
        showTrendingTags: form.showTrendingTags,
        showPartnerCard: form.showPartnerCard,
        showTrendingPosts: form.showTrendingPosts,
        ...(form.restrictSouthAsia !== savedRestriction.current
          ? { restrictSouthAsia: form.restrictSouthAsia }
          : {}),
      });
      savedRestriction.current = updated.restrictSouthAsia ?? false;
      setForm(toForm(updated));
      setTagsText(updated.trendingTags.join(', '));
      setSocialText(
        updated.socialLinks
          .map((link) => `${link.label}|${link.url}`)
          .join('\n'),
      );
      setSaved(true);
    } catch (cause) {
      setError(
        cause instanceof ApiError
          ? cause.message
          : 'Could not save site settings.',
      );
    } finally {
      setSaving(false);
    }
  }

  const tabs: { id: SettingsTab; label: string; badge: string }[] = [
    { id: 'branding', label: 'Branding & Logo', badge: 'Identity' },
    { id: 'theme', label: 'Themes & Colors', badge: 'Appearance' },
    { id: 'seo', label: 'SEO & Meta Tags', badge: 'Search' },
    { id: 'widgets', label: 'Sidebar & Footer', badge: 'Layout' },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        title="Blog Customization & Branding"
        description="Customize your blog's title, logo, color themes, button styling, and global SEO meta tags."
        action={
          <div className="flex items-center gap-3">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className={secondaryButtonClass}
            >
              View Live Blog ↗
            </a>
            <button
              type="button"
              className={primaryButtonClass}
              disabled={saving}
              onClick={() => void handleSave()}
            >
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        }
      />

      <ErrorBanner message={error} />
      {saved && (
        <div className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
          <span>
            <strong>Saved!</strong> Your site settings have been updated.
          </span>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold underline underline-offset-2"
          >
            Preview now ↗
          </a>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
                active
                  ? 'bg-slate-900 text-white shadow-sm dark:bg-slate-100 dark:text-slate-900'
                  : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] uppercase tracking-wider ${
                  active
                    ? 'bg-white/20 text-white dark:bg-slate-900/15 dark:text-slate-900'
                    : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Left Column: Active Tab Controls */}
        <div className="space-y-6">
          {activeTab === 'branding' && (
            <section className={`${cardClass} space-y-5 p-6`}>
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Brand Identity, Title &amp; Logos
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Set your publication title, tagline, header logo, and browser favicon.
                </p>
              </div>

              <Field
                label="Blog Title / Site Name"
                htmlFor="site-name"
                hint="Displayed in the top navigation bar, footer copyright, and appended to page titles."
              >
                <input
                  id="site-name"
                  className={inputClass}
                  value={form.siteName}
                  placeholder="e.g., WalletBriefly"
                  onChange={(event) => patch('siteName', event.target.value)}
                />
              </Field>

              <Field
                label="Tagline / Subtitle"
                htmlFor="tagline"
                hint="Used as the default subtitle and fallback meta description across the site."
              >
                <textarea
                  id="tagline"
                  className={`${inputClass} min-h-20 resize-y`}
                  value={form.tagline}
                  placeholder="Actionable personal finance advice on budgeting, investing, and building wealth."
                  onChange={(event) => patch('tagline', event.target.value)}
                />
              </Field>

              <div className="grid gap-5 pt-2 sm:grid-cols-2">
                <MediaField
                  label="Brand Logo (Header)"
                  hint="Recommended: PNG/WebP with transparent background (height ~32–64px)."
                  url={form.logoUrl}
                  uploading={uploadingSlot === 'logo'}
                  onPick={() => setPicker('logo')}
                  onUpload={(files) => void handleDirectUpload('logo', files)}
                  onClear={() => {
                    patch('logoMediaId', null);
                    patch('logoUrl', null);
                  }}
                />
                <MediaField
                  label="Browser Favicon"
                  hint="Recommended: Square PNG (32x32 or 64x64px) shown in browser tabs."
                  url={form.faviconUrl}
                  uploading={uploadingSlot === 'favicon'}
                  onPick={() => setPicker('favicon')}
                  onUpload={(files) => void handleDirectUpload('favicon', files)}
                  onClear={() => {
                    patch('faviconMediaId', null);
                    patch('faviconUrl', null);
                  }}
                />
              </div>
            </section>
          )}

          {activeTab === 'theme' && (
            <>
              <section className={`${cardClass} space-y-4 p-6`}>
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    One-Click Theme Presets
                  </h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Start with a curated color palette and customize individual hex colors below.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {THEME_PRESETS.map((preset) => {
                    const isSelected =
                      form.accentColor.toLowerCase() === preset.accentColor.toLowerCase() &&
                      form.backgroundColor.toLowerCase() === preset.backgroundColor.toLowerCase();
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyThemePreset(preset)}
                        className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition ${
                          isSelected
                            ? 'border-slate-900 ring-2 ring-slate-900/10 dark:border-slate-100 dark:ring-slate-100/20'
                            : 'border-slate-200 hover:border-slate-400 dark:border-slate-800 dark:hover:border-slate-600'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {preset.name}
                            </span>
                            <div className="flex items-center gap-1">
                              <span
                                className="size-4 rounded-full border border-black/10"
                                style={{ background: preset.backgroundColor }}
                                title={`Background: ${preset.backgroundColor}`}
                              />
                              <span
                                className="size-4 rounded-full border border-black/10"
                                style={{ background: preset.surfaceColor }}
                                title={`Surface: ${preset.surfaceColor}`}
                              />
                              <span
                                className="size-4 rounded-full border border-black/10"
                                style={{ background: preset.accentColor }}
                                title={`Accent: ${preset.accentColor}`}
                              />
                            </div>
                          </div>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {preset.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className={`${cardClass} space-y-5 p-6`}>
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    Custom Colors, Theme Mode &amp; Buttons
                  </h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Fine-tune your exact brand colors and button geometry.
                  </p>
                </div>

                <Field
                  label="Default Theme Mode"
                  htmlFor="theme-mode"
                  hint="Visitors can still toggle Dark/Light mode in the header; this sets their initial default."
                >
                  <select
                    id="theme-mode"
                    className={inputClass}
                    value={form.themeMode}
                    onChange={(event) =>
                      patch('themeMode', event.target.value as ThemeMode)
                    }
                  >
                    <option value="DARK">Dark Mode Default</option>
                    <option value="LIGHT">Light Mode Default</option>
                    <option value="SYSTEM">Match Visitor System Preference</option>
                  </select>
                </Field>

                <div className="grid gap-4 sm:grid-cols-2">
                  <ColorField
                    label="Primary Accent Color"
                    value={form.accentColor}
                    onChange={(value) => patch('accentColor', value)}
                  />
                  <ColorField
                    label="Page Background Color"
                    value={form.backgroundColor}
                    onChange={(value) => patch('backgroundColor', value)}
                  />
                  <ColorField
                    label="Card / Surface Color"
                    value={form.surfaceColor}
                    onChange={(value) => patch('surfaceColor', value)}
                  />
                  <ColorField
                    label="Primary Text Color"
                    value={form.textColor}
                    onChange={(value) => patch('textColor', value)}
                  />
                  <ColorField
                    label="Secondary / Muted Text"
                    value={form.mutedTextColor}
                    onChange={(value) => patch('mutedTextColor', value)}
                  />
                </div>

                <div className="grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2 dark:border-slate-800">
                  <Field label="Button Visual Style" htmlFor="button-style">
                    <select
                      id="button-style"
                      className={inputClass}
                      value={form.buttonStyle}
                      onChange={(event) =>
                        patch('buttonStyle', event.target.value as ButtonStyle)
                      }
                    >
                      <option value="SOLID">Solid Fill</option>
                      <option value="OUTLINE">Outline Border</option>
                      <option value="SOFT">Soft Translucent</option>
                    </select>
                  </Field>
                  <Field label="Button Corner Radius" htmlFor="button-radius">
                    <select
                      id="button-radius"
                      className={inputClass}
                      value={form.buttonRadius}
                      onChange={(event) =>
                        patch('buttonRadius', event.target.value as ButtonRadius)
                      }
                    >
                      <option value="SHARP">Sharp (4px)</option>
                      <option value="ROUNDED">Rounded (12px)</option>
                      <option value="PILL">Pill (Full capsule)</option>
                    </select>
                  </Field>
                </div>
              </section>
            </>
          )}

          {activeTab === 'seo' && (
            <section className={`${cardClass} space-y-5 p-6`}>
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Basic Meta Tags, SEO Title &amp; Description
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Configure how your blog appears on Google Search, Twitter/X cards, LinkedIn, and Facebook shares.
                </p>
              </div>

              <SeoFields
                idPrefix="home-seo"
                values={{
                  metaTitle: form.metaTitle,
                  metaDescription: form.metaDescription,
                  metaKeywords: form.metaKeywordsText,
                }}
                onChange={(seo) => {
                  patch('metaTitle', seo.metaTitle);
                  patch('metaDescription', seo.metaDescription);
                  patch('metaKeywordsText', seo.metaKeywords);
                }}
                fallbackTitle={form.siteName}
                fallbackDescription={form.tagline}
                previewPath="/"
              />

              <div className="space-y-2 border-t border-slate-200 pt-4 dark:border-slate-800">
                <Toggle
                  label="Restrict public blog access from South Asia"
                  checked={form.restrictSouthAsia}
                  onChange={(checked) => patch('restrictSouthAsia', checked)}
                />
                <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Applies on Vercel to Afghanistan, Bangladesh, Bhutan, India, Maldives,
                  Nepal, Pakistan and Sri Lanka. Visitors in the United States and
                  United Kingdom retain access.
                </p>
              </div>

              <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
                <MediaField
                  label="Default Open Graph / Social Share Image"
                  hint="Recommended: 1200x630px PNG or JPG. Shown when sharing your homepage or categories on social media."
                  url={form.ogImageUrl}
                  uploading={uploadingSlot === 'og'}
                  onPick={() => setPicker('og')}
                  onUpload={(files) => void handleDirectUpload('og', files)}
                  onClear={() => {
                    patch('ogImageMediaId', null);
                    patch('ogImageUrl', null);
                  }}
                />
              </div>
            </section>
          )}

          {activeTab === 'widgets' && (
            <>
              <section className={`${cardClass} space-y-4 p-6`}>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Sidebar Widgets &amp; Newsletter
                </h2>
                <Toggle
                  label="Show newsletter signup box"
                  checked={form.showNewsletter}
                  onChange={(checked) => patch('showNewsletter', checked)}
                />
                <Field label="Newsletter Title" htmlFor="newsletter-title">
                  <input
                    id="newsletter-title"
                    className={inputClass}
                    value={form.newsletterTitle}
                    onChange={(event) => patch('newsletterTitle', event.target.value)}
                  />
                </Field>
                <Field label="Newsletter Description" htmlFor="newsletter-blurb">
                  <textarea
                    id="newsletter-blurb"
                    className={`${inputClass} min-h-16 resize-y`}
                    value={form.newsletterBlurb}
                    onChange={(event) => patch('newsletterBlurb', event.target.value)}
                  />
                </Field>

                <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
                  <Toggle
                    label="Show trending topic tags"
                    checked={form.showTrendingTags}
                    onChange={(checked) => patch('showTrendingTags', checked)}
                  />
                  <div className="mt-3">
                    <Field
                      label="Trending Tags (comma-separated)"
                      htmlFor="trending-tags"
                    >
                      <input
                        id="trending-tags"
                        className={inputClass}
                        value={tagsText}
                        onChange={(event) => {
                          setTagsText(event.target.value);
                          setSaved(false);
                        }}
                      />
                    </Field>
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
                  <Toggle
                    label="Show sponsored / partner card"
                    checked={form.showPartnerCard}
                    onChange={(checked) => patch('showPartnerCard', checked)}
                  />
                  <div className="mt-3 space-y-3">
                    <Field label="Partner Title" htmlFor="partner-title">
                      <input
                        id="partner-title"
                        className={inputClass}
                        value={form.partnerTitle}
                        onChange={(event) => patch('partnerTitle', event.target.value)}
                      />
                    </Field>
                    <Field label="Partner Description" htmlFor="partner-body">
                      <textarea
                        id="partner-body"
                        className={`${inputClass} min-h-16 resize-y`}
                        value={form.partnerBody}
                        onChange={(event) => patch('partnerBody', event.target.value)}
                      />
                    </Field>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Partner Button Text" htmlFor="partner-cta">
                        <input
                          id="partner-cta"
                          className={inputClass}
                          value={form.partnerCta}
                          onChange={(event) => patch('partnerCta', event.target.value)}
                        />
                      </Field>
                      <Field label="Partner Destination URL" htmlFor="partner-url">
                        <input
                          id="partner-url"
                          className={inputClass}
                          value={form.partnerUrl}
                          onChange={(event) => patch('partnerUrl', event.target.value)}
                        />
                      </Field>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
                  <Toggle
                    label="Show trending posts list in sidebar"
                    checked={form.showTrendingPosts}
                    onChange={(checked) => patch('showTrendingPosts', checked)}
                  />
                </div>
              </section>

              <section className={`${cardClass} space-y-4 p-6`}>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Footer &amp; Social Profiles
                </h2>
                <Field label="Footer About Blurb" htmlFor="footer-blurb">
                  <textarea
                    id="footer-blurb"
                    className={`${inputClass} min-h-20 resize-y`}
                    value={form.footerBlurb}
                    onChange={(event) => patch('footerBlurb', event.target.value)}
                  />
                </Field>
                <Field
                  label="Social Links (one per line: Label|https://…)"
                  htmlFor="social-links"
                >
                  <textarea
                    id="social-links"
                    className={`${inputClass} min-h-24 resize-y font-mono text-xs`}
                    value={socialText}
                    onChange={(event) => {
                      setSocialText(event.target.value);
                      setSaved(false);
                    }}
                  />
                </Field>
              </section>
            </>
          )}
        </div>

        {/* Right Column: Sticky Live Preview Card */}
        <div className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <div className={`${cardClass} overflow-hidden p-4`}>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Live Blog Preview
            </p>

            <div
              className="overflow-hidden rounded-xl border border-slate-200 shadow-sm dark:border-slate-700"
              style={{
                background: form.backgroundColor,
                color: form.textColor,
              }}
            >
              {/* Simulated Header */}
              <div
                className="flex items-center justify-between border-b px-4 py-3"
                style={{
                  borderColor: `${form.textColor}1a`,
                  background: form.surfaceColor,
                }}
              >
                <div className="flex items-center gap-2">
                  {form.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={form.logoUrl}
                      alt={form.siteName}
                      className="h-6 w-auto object-contain"
                    />
                  ) : (
                    <span className="text-sm font-bold tracking-tight">
                      {form.siteName || 'Site Title'}
                    </span>
                  )}
                </div>
                <span
                  className="text-[11px] font-medium"
                  style={{ color: form.mutedTextColor }}
                >
                  Investing · FIRE
                </span>
              </div>

              {/* Simulated Hero */}
              <div className="space-y-3 p-4">
                <span
                  className="inline-block text-[10px] font-semibold uppercase tracking-widest"
                  style={{ color: form.accentColor }}
                >
                  Featured Guide
                </span>
                <h3 className="text-base font-bold leading-snug">
                  {form.metaTitle.trim() || form.siteName || 'Blog Headline'}
                </h3>
                <p
                  className="line-clamp-3 text-xs leading-relaxed"
                  style={{ color: form.mutedTextColor }}
                >
                  {form.metaDescription.trim() ||
                    form.tagline ||
                    'Your blog description and meta summary will appear here.'}
                </p>

                <div className="pt-1">
                  <span
                    className="inline-block px-3.5 py-1.5 text-xs font-semibold"
                    style={{
                      background:
                        form.buttonStyle === 'SOLID'
                          ? form.accentColor
                          : form.buttonStyle === 'SOFT'
                            ? `${form.accentColor}26`
                            : 'transparent',
                      color:
                        form.buttonStyle === 'SOLID'
                          ? form.backgroundColor
                          : form.accentColor,
                      border:
                        form.buttonStyle === 'OUTLINE'
                          ? `1.5px solid ${form.accentColor}`
                          : 'none',
                      borderRadius:
                        form.buttonRadius === 'PILL'
                          ? '9999px'
                          : form.buttonRadius === 'SHARP'
                            ? '0.25rem'
                            : '0.65rem',
                    }}
                  >
                    Read Article
                  </span>
                </div>
              </div>

              {/* Simulated Surface Card */}
              <div
                className="m-3 rounded-lg p-3 text-xs"
                style={{ background: form.surfaceColor }}
              >
                <p className="font-semibold" style={{ color: form.textColor }}>
                  {form.newsletterTitle || 'Newsletter'}
                </p>
                <p
                  className="mt-1 line-clamp-2 text-[11px]"
                  style={{ color: form.mutedTextColor }}
                >
                  {form.newsletterBlurb}
                </p>
              </div>
            </div>

            {/* Active Meta Summary */}
            <div className="mt-4 space-y-2 border-t border-slate-200 pt-3 text-xs dark:border-slate-800">
              <div className="flex justify-between">
                <span className="text-slate-500">Default Theme:</span>
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  {form.themeMode}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Meta Title:</span>
                <span className="max-w-[170px] truncate font-medium text-slate-800 dark:text-slate-200">
                  {form.metaTitle.trim() || `${form.siteName} (Default)`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Keywords:</span>
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  {parseKeywordsInput(form.metaKeywordsText).length} tags
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            className={`${primaryButtonClass} w-full justify-center`}
            disabled={saving}
            onClick={() => void handleSave()}
          >
            {saving ? 'Saving…' : 'Save All Changes'}
          </button>
        </div>
      </div>

      {picker && (
        <MediaPicker
          imagesOnly
          onClose={() => setPicker(null)}
          onSelect={(asset) => {
            if (picker === 'logo') {
              patch('logoMediaId', asset.id);
              patch('logoUrl', asset.url);
            } else if (picker === 'favicon') {
              patch('faviconMediaId', asset.id);
              patch('faviconUrl', asset.url);
            } else {
              patch('ogImageMediaId', asset.id);
              patch('ogImageUrl', asset.url);
            }
            setPicker(null);
          }}
        />
      )}
    </div>
  );
}

function toForm(settings: SiteSettings): FormState {
  return {
    siteName: settings.siteName,
    tagline: settings.tagline,
    logoMediaId: settings.logoMediaId,
    faviconMediaId: settings.faviconMediaId,
    ogImageMediaId: settings.ogImageMediaId,
    logoUrl: settings.logoUrl,
    faviconUrl: settings.faviconUrl,
    ogImageUrl: settings.ogImageUrl,
    metaTitle: settings.metaTitle ?? '',
    metaDescription: settings.metaDescription ?? '',
    metaKeywordsText: formatKeywordsInput(settings.metaKeywords),
    themeMode: settings.themeMode,
    accentColor: settings.accentColor,
    backgroundColor: settings.backgroundColor,
    surfaceColor: settings.surfaceColor,
    textColor: settings.textColor,
    mutedTextColor: settings.mutedTextColor,
    buttonStyle: settings.buttonStyle,
    buttonRadius: settings.buttonRadius,
    newsletterTitle: settings.newsletterTitle,
    newsletterBlurb: settings.newsletterBlurb,
    trendingTags: settings.trendingTags,
    partnerTitle: settings.partnerTitle,
    partnerBody: settings.partnerBody,
    partnerCta: settings.partnerCta,
    partnerUrl: settings.partnerUrl,
    footerBlurb: settings.footerBlurb,
    socialLinks: settings.socialLinks,
    showNewsletter: settings.showNewsletter,
    showTrendingTags: settings.showTrendingTags,
    showPartnerCard: settings.showPartnerCard,
    showTrendingPosts: settings.showTrendingPosts,
    restrictSouthAsia: settings.restrictSouthAsia ?? false,
  };
}

function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className={labelClass} htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {hint && (
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {hint}
        </p>
      )}
    </div>
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      <div className="flex gap-2">
        <input
          type="color"
          className="h-10 w-12 cursor-pointer rounded border border-slate-300 bg-white p-1 dark:border-slate-700 dark:bg-slate-950"
          value={normalizeHex(value)}
          onChange={(event) => onChange(event.target.value)}
        />
        <input
          className={`${inputClass} font-mono uppercase`}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
    </div>
  );
}

function MediaField({
  label,
  hint,
  url,
  uploading,
  onPick,
  onUpload,
  onClear,
}: {
  label: string;
  hint?: string;
  url: string | null;
  uploading?: boolean;
  onPick: () => void;
  onUpload: (files: FileList | null) => void;
  onClear: () => void;
}) {
  return (
    <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
      <p className={labelClass}>{label}</p>
      {hint && (
        <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
          {hint}
        </p>
      )}
      {url ? (
        <div className="mb-3 flex h-20 items-center justify-center rounded-lg border border-slate-200 bg-slate-100/70 p-2 dark:border-slate-700 dark:bg-slate-900">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url}
            alt={label}
            className="max-h-16 w-auto object-contain"
          />
        </div>
      ) : (
        <div className="mb-3 flex h-20 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-400 dark:border-slate-700 dark:bg-slate-900/50">
          No image selected
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <label className={`${primaryButtonClass} cursor-pointer text-xs`}>
          {uploading ? 'Uploading…' : 'Upload New'}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="sr-only"
            disabled={uploading}
            onChange={(event) => {
              onUpload(event.target.files);
              event.target.value = '';
            }}
          />
        </label>
        <button
          type="button"
          className={`${secondaryButtonClass} text-xs`}
          onClick={onPick}
        >
          Media Library
        </button>
        {url && (
          <button
            type="button"
            className={`${secondaryButtonClass} text-xs text-rose-600 dark:text-rose-400`}
            onClick={onClear}
          >
            Remove
          </button>
        )}
      </div>
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-300">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 rounded border-slate-300"
      />
      {label}
    </label>
  );
}

function normalizeHex(value: string): string {
  if (/^#[0-9a-fA-F]{6}$/.test(value)) {
    return value;
  }
  if (/^#[0-9a-fA-F]{3}$/.test(value)) {
    const [, a, b, c] = value;
    return `#${a}${a}${b}${b}${c}${c}`;
  }
  return '#000000';
}
