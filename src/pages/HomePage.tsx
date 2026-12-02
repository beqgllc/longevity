import { ArrowRight, Check } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import {
  Button,
  Container,
  DisclosureNotice,
  Divider,
  Eyebrow,
  Section,
  Surface,
} from '../design-system/primitives';
import { TRANSLATIONS } from '../i18n/translations';
import type { AppRoute } from '../types/foundation';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const { preferences } = usePreferences();
  const t = TRANSLATIONS[preferences.language].home;

  return (
    <div>
      {/* Hero Section */}
      <Section className="pt-12 pb-14 sm:pt-16 sm:pb-20">
        <Container>
          <div className="max-w-3xl space-y-6">
            <Eyebrow>{t.eyebrow}</Eyebrow>

            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-[1.12] text-balance">
              {t.heroTitle}
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300 max-w-2xl">
              {t.heroSubtitle}
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
              <Button
                variant="primary"
                size="lg"
                onClick={() => onNavigate('assessment')}
              >
                <span>{t.primaryCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>

              <Button
                variant="secondary"
                size="lg"
                onClick={() => onNavigate('methodology')}
              >
                {t.secondaryCta}
              </Button>
            </div>

            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {t.trustLine}
            </p>
          </div>
        </Container>
      </Section>

      <Divider />

      {/* Architecture & Structure Pillars */}
      <Section>
        <Container className="space-y-10">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
              {t.overviewHeading}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {t.overviewLead}
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {t.pillars.map((pillar) => (
              <Surface key={pillar.number} className="p-6 space-y-2.5">
                <p className="font-mono-tabular text-xs font-semibold text-blue-700 dark:text-blue-400">
                  {pillar.number}.
                </p>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {pillar.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {pillar.description}
                </p>
              </Surface>
            ))}
          </div>
        </Container>
      </Section>

      <Divider />

      {/* Free vs $1.99 One-Time Lifetime Premium */}
      <Section>
        <Container className="grid gap-6 lg:grid-cols-2 items-stretch">
          <Surface className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-50">
                  {t.freeTierTitle}
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  {t.freeTierSubtitle}
                </p>
              </div>

              <ul className="space-y-3 pt-2">
                {t.freeTierItems.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-blue-700 dark:text-blue-400"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <Button variant="primary" onClick={() => onNavigate('assessment')}>
                {t.primaryCta}
              </Button>
            </div>
          </Surface>

          <Surface muted className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-50">
                  {t.premiumTierTitle}
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  {t.premiumTierSubtitle}
                </p>
              </div>

              <ul className="space-y-3 pt-2">
                {t.premiumTierItems.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-slate-600 dark:text-slate-300"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <Button variant="secondary" onClick={() => onNavigate('premium')}>
                {t.premiumCta}
              </Button>
            </div>
          </Surface>
        </Container>
      </Section>

      <Divider />

      {/* Scientific Honesty Banner */}
      <Section>
        <Container narrow>
          <DisclosureNotice
            tone="neutral"
            title={t.integrityHeading}
            body={t.integrityBody}
          />
          <div className="mt-4">
            <Button variant="ghost" onClick={() => onNavigate('methodology')}>
              <span>{t.integrityAction}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </Container>
      </Section>
    </div>
  );
}
