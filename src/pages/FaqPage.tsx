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
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1A1D1B] dark:text-[#F3F1EB] text-balance">
            {t.title}
          </h1>
          <p className="text-base text-[#464C48] dark:text-[#C9CEC8]">{t.subtitle}</p>
        </div>

        <Surface className="divide-y divide-[#E4DDD0] dark:divide-[#28332E]">
          {t.items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.question} className="p-5 sm:p-6">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex min-h-[44px] w-full items-center justify-between gap-4 text-left font-medium text-[#1A1D1B] dark:text-[#F3F1EB] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1B4D3E] dark:focus-visible:outline-[#58B894] rounded"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#626964] dark:text-[#98A19B] transition-transform ${
                      isOpen ? 'rotate-180 text-[#1B4D3E] dark:text-[#58B894]' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <p className="mt-3 text-sm leading-relaxed text-[#464C48] dark:text-[#C9CEC8]">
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
