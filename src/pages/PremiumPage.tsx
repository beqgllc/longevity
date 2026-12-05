import { usePreferences } from '../context/PreferencesContext';
import {
  Button,
  Container,
  DisclosureNotice,
  Eyebrow,
  Section,
  Surface,
} from '../design-system/primitives';
import { TRANSLATIONS } from '../i18n/translations';
import type { AppRoute } from '../types/foundation';

interface PremiumPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function PremiumPage({ onNavigate }: PremiumPageProps) {
  const { preferences } = usePreferences();
  const t = TRANSLATIONS[preferences.language].premium;

  return (
    <Section>
      <Container narrow className="space-y-8">
        <div className="space-y-3">
          <Eyebrow>{t.eyebrow}</Eyebrow>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1A1D1B] dark:text-[#F3F1EB] text-balance">
            {t.title}
          </h1>
          <p className="text-base leading-relaxed text-[#464C48] dark:text-[#C9CEC8]">
            {t.subtitle}
          </p>
        </div>

        <Surface className="p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-display text-4xl font-semibold font-mono-tabular text-[#1B4D3E] dark:text-[#58B894]">
              {t.priceLabel}
            </span>
            <span className="text-xs sm:text-sm text-[#626964] dark:text-[#98A19B]">
              {t.priceNote}
            </span>
          </div>

          <h2 className="pt-2 text-sm font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
            {t.includedHeading}
          </h2>

          <div className="divide-y divide-[#E4DDD0] dark:divide-[#28332E]">
            {t.features.map((feat) => (
              <div key={feat.title} className="py-4 space-y-1">
                <p className="font-medium text-[#1A1D1B] dark:text-[#F3F1EB]">
                  {feat.title}
                </p>
                <p className="text-sm text-[#464C48] dark:text-[#C9CEC8]">
                  {feat.description}
                </p>
              </div>
            ))}
          </div>
        </Surface>

        <DisclosureNotice
          tone="neutral"
          title={t.securityNoteTitle}
          body={t.securityNoteBody}
        />

        <div>
          <Button variant="primary" onClick={() => onNavigate('assessment')}>
            {t.freeComparisonCta}
          </Button>
        </div>
      </Container>
    </Section>
  );
}
