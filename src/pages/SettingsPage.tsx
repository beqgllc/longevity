import { useState } from 'react';
import { usePreferences } from '../context/PreferencesContext';
import {
  Button,
  Container,
  DisclosureNotice,
  Eyebrow,
  Section,
  Surface,
} from '../design-system/primitives';
import { LANGUAGE_LABELS, TRANSLATIONS } from '../i18n/translations';
import type {
  MotionPreference,
  SupportedLanguage,
  TextScale,
  ThemePreference,
} from '../types/foundation';

export function SettingsPage() {
  const {
    preferences,
    setLanguage,
    setTheme,
    setTextScale,
    setMotion,
    setHighContrast,
    resetPreferences,
  } = usePreferences();

  const t = TRANSLATIONS[preferences.language].settings;
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const languages: SupportedLanguage[] = ['en', 'es', 'fr', 'zh-CN', 'ru'];
  const themes: ThemePreference[] = ['auto', 'light', 'dark'];
  const textScales: TextScale[] = ['standard', 'large', 'xlarge'];
  const motions: MotionPreference[] = ['auto', 'reduce'];

  return (
    <Section>
      <Container narrow className="space-y-8">
        <div className="space-y-2">
          <Eyebrow>{t.eyebrow}</Eyebrow>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
            {t.title}
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300">{t.subtitle}</p>
        </div>

        {/* Language Selector */}
        <Surface className="p-6 space-y-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              {t.languageTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t.languageDescription}
            </p>
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            {languages.map((lang) => {
              const active = preferences.language === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setLanguage(lang)}
                  className={`min-h-[44px] rounded-lg border px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-blue-600 bg-blue-50 text-blue-900 dark:border-blue-400 dark:bg-blue-950/40 dark:text-blue-200'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#161C28] dark:text-slate-300'
                  }`}
                >
                  {LANGUAGE_LABELS[lang]}
                </button>
              );
            })}
          </div>
        </Surface>

        {/* Theme Selector */}
        <Surface className="p-6 space-y-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              {t.themeTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t.themeDescription}
            </p>
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            {themes.map((themeOpt) => {
              const active = preferences.theme === themeOpt;
              return (
                <button
                  key={themeOpt}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTheme(themeOpt)}
                  className={`min-h-[44px] rounded-lg border px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-blue-600 bg-blue-50 text-blue-900 dark:border-blue-400 dark:bg-blue-950/40 dark:text-blue-200'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#161C28] dark:text-slate-300'
                  }`}
                >
                  {t.themeOptions[themeOpt]}
                </button>
              );
            })}
          </div>
        </Surface>

        {/* Accessibility Controls */}
        <Surface className="p-6 space-y-6">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              {t.accessibilityTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t.accessibilityDescription}
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              {t.textSizeLabel}
            </p>
            <div className="grid gap-2 sm:grid-cols-3">
              {textScales.map((scale) => {
                const active = preferences.textScale === scale;
                return (
                  <button
                    key={scale}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTextScale(scale)}
                    className={`min-h-[44px] rounded-lg border px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-blue-600 bg-blue-50 text-blue-900 dark:border-blue-400 dark:bg-blue-950/40 dark:text-blue-200'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#161C28] dark:text-slate-300'
                    }`}
                  >
                    {t.textSizes[scale]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              {t.motionLabel}
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {motions.map((m) => {
                const active = preferences.motion === m;
                return (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMotion(m)}
                    className={`min-h-[44px] rounded-lg border px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-blue-600 bg-blue-50 text-blue-900 dark:border-blue-400 dark:bg-blue-950/40 dark:text-blue-200'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#161C28] dark:text-slate-300'
                    }`}
                  >
                    {t.motionOptions[m]}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex min-h-[44px] items-center justify-between gap-4 rounded-lg border border-slate-200 px-4 py-3 text-sm dark:border-slate-800 cursor-pointer">
            <div>
              <p className="font-medium text-slate-900 dark:text-slate-100">
                High Contrast Borders & Text
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Strengthens border and muted text contrast across light and dark themes.
              </p>
            </div>
            <input
              type="checkbox"
              checked={preferences.highContrast}
              onChange={(e) => setHighContrast(e.target.checked)}
              className="h-5 w-5 accent-blue-600"
            />
          </label>
        </Surface>

        <DisclosureNotice
          tone="neutral"
          title={t.screenReaderTitle}
          body={t.screenReaderBody}
        />

        <Surface className="p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            {t.privacyTitle}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">{t.privacyBody}</p>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="secondary"
              onClick={() => {
                resetPreferences();
                setResetMessage(t.resetConfirmed);
              }}
            >
              {t.resetButton}
            </Button>
            {resetMessage && (
              <p role="status" className="text-xs text-blue-700 dark:text-blue-400">
                {resetMessage}
              </p>
            )}
          </div>
        </Surface>
      </Container>
    </Section>
  );
}
