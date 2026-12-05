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

  const activeChoiceClass =
    'border-[#1B4D3E] bg-[#E9F2EE] text-[#1B4D3E] dark:border-[#58B894] dark:bg-[#192923] dark:text-[#58B894]';
  const inactiveChoiceClass =
    'border-[#E4DDD0] bg-white text-[#464C48] hover:bg-[#FAF7F2] dark:border-[#28332E] dark:bg-[#1B221F] dark:text-[#C9CEC8] dark:hover:bg-[#222B27]';

  return (
    <Section>
      <Container narrow className="space-y-8">
        <div className="space-y-2">
          <Eyebrow>{t.eyebrow}</Eyebrow>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1A1D1B] dark:text-[#F3F1EB] text-balance">
            {t.title}
          </h1>
          <p className="text-base text-[#464C48] dark:text-[#C9CEC8]">{t.subtitle}</p>
        </div>

        {/* Language Selector */}
        <Surface className="p-6 space-y-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
              {t.languageTitle}
            </h2>
            <p className="text-sm text-[#626964] dark:text-[#98A19B]">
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
                  className={`min-h-[44px] rounded-xl border px-4 py-2 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1B4D3E] dark:focus-visible:outline-[#58B894] ${
                    active ? activeChoiceClass : inactiveChoiceClass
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
            <h2 className="font-display text-lg font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
              {t.themeTitle}
            </h2>
            <p className="text-sm text-[#626964] dark:text-[#98A19B]">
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
                  className={`min-h-[44px] rounded-xl border px-4 py-2 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1B4D3E] dark:focus-visible:outline-[#58B894] ${
                    active ? activeChoiceClass : inactiveChoiceClass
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
            <h2 className="font-display text-lg font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
              {t.accessibilityTitle}
            </h2>
            <p className="text-sm text-[#626964] dark:text-[#98A19B]">
              {t.accessibilityDescription}
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-[#1A1D1B] dark:text-[#F3F1EB]">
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
                    className={`min-h-[44px] rounded-xl border px-4 py-2 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1B4D3E] dark:focus-visible:outline-[#58B894] ${
                      active ? activeChoiceClass : inactiveChoiceClass
                    }`}
                  >
                    {t.textSizes[scale]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-[#1A1D1B] dark:text-[#F3F1EB]">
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
                    className={`min-h-[44px] rounded-xl border px-4 py-2 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1B4D3E] dark:focus-visible:outline-[#58B894] ${
                      active ? activeChoiceClass : inactiveChoiceClass
                    }`}
                  >
                    {t.motionOptions[m]}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex min-h-[44px] items-center justify-between gap-4 rounded-xl border border-[#E4DDD0] px-4 py-3 text-sm dark:border-[#28332E] cursor-pointer">
            <div>
              <p className="font-medium text-[#1A1D1B] dark:text-[#F3F1EB]">
                High Contrast Borders & Text
              </p>
              <p className="text-xs text-[#626964] dark:text-[#98A19B]">
                Strengthens border and muted text contrast across light and dark themes.
              </p>
            </div>
            <input
              type="checkbox"
              checked={preferences.highContrast}
              onChange={(e) => setHighContrast(e.target.checked)}
              className="h-5 w-5 accent-[#1B4D3E] dark:accent-[#58B894]"
            />
          </label>
        </Surface>

        <DisclosureNotice
          tone="neutral"
          title={t.screenReaderTitle}
          body={t.screenReaderBody}
        />

        <Surface className="p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
            {t.privacyTitle}
          </h2>
          <p className="text-sm text-[#464C48] dark:text-[#C9CEC8]">{t.privacyBody}</p>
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
              <p role="status" className="text-xs text-[#1B4D3E] dark:text-[#58B894]">
                {resetMessage}
              </p>
            )}
          </div>
        </Surface>
      </Container>
    </Section>
  );
}
