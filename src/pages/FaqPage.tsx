import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { usePreferences } from '../context/PreferencesContext';
import { Container, Eyebrow, Section, Surface } from '../design-system/primitives';
import { TRANSLATIONS } from '../i18n/translations';

export function FaqPage() {
  const { preferences } = usePreferences();
  const t = TRANSLATIONS[preferences.language].faq;
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <Section>
      <Container narrow className="space-y-8">
        <div className="space-y-3">
          <Eyebrow>{t.eyebrow}</Eyebrow>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
            {t.title}
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300">{t.subtitle}</p>
        </div>

        <Surface className="divide-y divide-slate-200 dark:divide-slate-800">
          {t.items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.question} className="p-5 sm:p-6">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex min-h-[44px] w-full items-center justify-between gap-4 text-left font-medium text-slate-900 dark:text-slate-100 cursor-pointer"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-slate-500 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.answer}
                  </p>
                )}
              </div>
            );
          })}
        </Surface>
      </Container>
    </Section>
  );
}
