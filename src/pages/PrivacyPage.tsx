import { usePreferences } from '../context/PreferencesContext';
import { Container, Eyebrow, Section, Surface } from '../design-system/primitives';
import { TRANSLATIONS } from '../i18n/translations';

export function PrivacyPage() {
  const { preferences } = usePreferences();
  const t = TRANSLATIONS[preferences.language].privacy;

  return (
    <Section>
      <Container narrow className="space-y-8">
        <div className="space-y-2">
          <Eyebrow>{t.eyebrow}</Eyebrow>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {t.title}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.updatedLabel}</p>
        </div>

        <Surface className="divide-y divide-slate-200 dark:divide-slate-800">
          {t.sections.map((sec) => (
            <div key={sec.heading} className="p-6 space-y-2">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                {sec.heading}
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {sec.body}
              </p>
            </div>
          ))}
        </Surface>
      </Container>
    </Section>
  );
}
