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
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1A1D1B] dark:text-[#F3F1EB]">
            {t.title}
          </h1>
          <p className="text-xs font-mono-tabular text-[#626964] dark:text-[#98A19B]">
            {t.updatedLabel}
          </p>
        </div>

        <Surface className="divide-y divide-[#E4DDD0] dark:divide-[#28332E]">
          {t.sections.map((sec) => (
            <div key={sec.heading} className="p-6 space-y-2">
              <h2 className="font-display text-lg font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                {sec.heading}
              </h2>
              <p className="text-sm leading-relaxed text-[#464C48] dark:text-[#C9CEC8]">
                {sec.body}
              </p>
            </div>
          ))}
        </Surface>
      </Container>
    </Section>
  );
}
