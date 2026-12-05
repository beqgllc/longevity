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
      {/* Hero Section: Editorial Asymmetric Split */}
      <Section className="pt-10 pb-14 sm:pt-16 sm:pb-20">
        <Container>
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-7 space-y-6">
              <Eyebrow>{t.eyebrow}</Eyebrow>

              <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] font-semibold tracking-tight text-[#1A1D1B] dark:text-[#F3F1EB] leading-[1.09] text-balance">
                {t.heroTitle}
              </h1>

              <p className="text-base sm:text-lg leading-relaxed text-[#464C48] dark:text-[#C9CEC8] max-w-2xl">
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

              <p className="text-xs sm:text-sm text-[#626964] dark:text-[#98A19B] pt-1">
                {t.trustLine}
              </p>
            </div>

            {/* Bespoke Illustrative Survival Horizon Plate (Pure Geometric Diagram — No Fabricated Personal Claims) */}
            <div className="lg:col-span-5" aria-hidden="true">
              <Surface className="p-6 sm:p-7 bg-gradient-to-b from-white to-[#F7F3EB] dark:from-[#141917] dark:to-[#111614]">
                <div className="flex items-baseline justify-between gap-4 border-b border-[#E4DDD0] pb-4 dark:border-[#28332E]">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1B4D3E] dark:text-[#58B894]">
                      CDC / NCHS 2024 · NVSR 75-05
                    </p>
                    <p className="mt-1 font-display text-lg font-medium text-[#1A1D1B] dark:text-[#F3F1EB]">
                      S(t) · 90% CI
                    </p>
                  </div>
                  <span className="font-mono-tabular text-xs text-[#626964] dark:text-[#98A19B]">
                    HR = 1.00
                  </span>
                </div>

                <div className="mt-5">
                  <svg
                    viewBox="0 0 360 190"
                    className="w-full h-auto overflow-visible"
                    role="presentation"
                  >
                    <defs>
                      <linearGradient id="heroHorizonBand" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="currentColor" stopOpacity="0.03" />
                      </linearGradient>
                    </defs>

                    {/* Subtle coordinate grid */}
                    <g className="text-[#E4DDD0] dark:text-[#28332E]" stroke="currentColor" strokeWidth="1">
                      <line x1="28" y1="22" x2="344" y2="22" strokeDasharray="3 4" />
                      <line x1="28" y1="68" x2="344" y2="68" strokeDasharray="3 4" />
                      <line x1="28" y1="114" x2="344" y2="114" strokeDasharray="3 4" />
                      <line x1="28" y1="160" x2="344" y2="160" />
                    </g>

                    {/* Axis ticks */}
                    <g className="fill-[#626964] dark:fill-[#98A19B] font-mono-tabular" fontSize="9.5">
                      <text x="0" y="25">100%</text>
                      <text x="5" y="71">66%</text>
                      <text x="5" y="117">33%</text>
                      <text x="10" y="163">0%</text>
                      <text x="28" y="178">x₀</text>
                      <text x="180" y="178">eₓ</text>
                      <text x="322" y="178">100+</text>
                    </g>

                    {/* Illustrative uncertainty band */}
                    <path
                      d="M 28 24 C 115 26, 175 44, 224 88 C 266 126, 302 150, 344 158 L 344 160 C 296 157, 250 140, 204 102 C 156 62, 104 34, 28 27 Z"
                      className="text-[#246A73] dark:text-[#5EC2CE]"
                      fill="url(#heroHorizonBand)"
                    />

                    {/* Population baseline curve (dashed) */}
                    <path
                      d="M 28 25 C 110 29, 170 50, 218 95 C 262 136, 300 154, 344 159"
                      fill="none"
                      className="text-[#737A75] dark:text-[#98A19B]"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeDasharray="5 4"
                    />

                    {/* Primary survival trajectory */}
                    <path
                      d="M 28 25 C 118 28, 182 46, 228 91 C 270 131, 304 152, 344 159"
                      fill="none"
                      className="text-[#1B4D3E] dark:text-[#58B894]"
                      stroke="currentColor"
                      strokeWidth="2.75"
                      strokeLinecap="round"
                    />

                    {/* Expected mean guide */}
                    <line
                      x1="186"
                      y1="16"
                      x2="186"
                      y2="160"
                      className="text-[#9A6324] dark:text-[#E0A96D]"
                      stroke="currentColor"
                      strokeWidth="1.25"
                      strokeDasharray="3 3"
                    />
                    <circle
                      cx="186"
                      cy="57"
                      r="4"
                      className="fill-[#FAF7F2] stroke-[#1B4D3E] dark:fill-[#141917] dark:stroke-[#58B894]"
                      strokeWidth="2.5"
                    />
                  </svg>
                </div>

                <div className="mt-4 flex items-center justify-between gap-4 border-t border-[#E4DDD0] pt-3.5 text-[11px] font-mono-tabular text-[#626964] dark:border-[#28332E] dark:text-[#98A19B]">
                  <span>25 Questions · 5 Domains</span>
                  <span>e₀ – 100 yrs</span>
                </div>
              </Surface>
            </div>
          </div>
        </Container>
      </Section>

      <Divider />

      {/* Architecture & Structure Pillars: Editorial Numbered Grid */}
      <Section>
        <Container className="space-y-12">
          <div className="max-w-2xl space-y-2.5">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#1A1D1B] dark:text-[#F3F1EB] text-balance">
              {t.overviewHeading}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#464C48] dark:text-[#C9CEC8]">
              {t.overviewLead}
            </p>
          </div>

          <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {t.pillars.map((pillar) => (
              <div
                key={pillar.number}
                className="border-t border-[#E4DDD0] pt-6 dark:border-[#28332E] space-y-2.5"
              >
                <p className="font-display text-xl font-medium text-[#1B4D3E] dark:text-[#58B894] font-mono-tabular">
                  {pillar.number}
                </p>
                <h3 className="font-display text-xl font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                  {pillar.title}
                </h3>
                <p className="text-sm sm:text-base leading-relaxed text-[#464C48] dark:text-[#C9CEC8]">
                  {pillar.description}
                </p>
              </div>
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
                <h2 className="font-display text-2xl font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                  {t.freeTierTitle}
                </h2>
                <p className="mt-1.5 text-sm text-[#464C48] dark:text-[#98A19B]">
                  {t.freeTierSubtitle}
                </p>
              </div>

              <ul className="space-y-3 pt-2">
                {t.freeTierItems.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[#1A1D1B] dark:text-[#C9CEC8]">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4D3E] dark:text-[#58B894]"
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
                <h2 className="font-display text-2xl font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                  {t.premiumTierTitle}
                </h2>
                <p className="mt-1.5 text-sm text-[#464C48] dark:text-[#98A19B]">
                  {t.premiumTierSubtitle}
                </p>
              </div>

              <ul className="space-y-3 pt-2">
                {t.premiumTierItems.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[#1A1D1B] dark:text-[#C9CEC8]">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#9A6324] dark:text-[#E0A96D]"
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
