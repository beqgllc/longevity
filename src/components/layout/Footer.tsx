import { usePreferences } from '../../context/PreferencesContext';
import { Container } from '../../design-system/primitives';
import { TRANSLATIONS } from '../../i18n/translations';
import type { AppRoute } from '../../types/foundation';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { preferences } = usePreferences();
  const t = TRANSLATIONS[preferences.language];

  const links: { route: AppRoute; label: string }[] = [
    { route: 'methodology', label: t.footer.methodology },
    { route: 'privacy', label: t.footer.privacy },
    { route: 'terms', label: t.footer.terms },
    { route: 'faq', label: t.footer.faq },
    { route: 'design-system', label: t.footer.designSystem },
  ];

  return (
    <footer className="border-t border-[#E4DDD0] bg-[#F5F1E9] dark:border-[#28332E] dark:bg-[#0D100F]">
      <Container className="py-10 sm:py-12">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="max-w-md space-y-2">
            <p className="font-display text-lg font-semibold tracking-tight text-[#1A1D1B] dark:text-[#F3F1EB]">
              {t.brandName}
            </p>
            <p className="text-sm leading-relaxed text-[#464C48] dark:text-[#98A19B]">
              {t.footer.tagline}
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2"
          >
            {links.map((link) => (
              <a
                key={link.route}
                href={`/${link.route}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(link.route);
                }}
                className="min-h-[44px] inline-flex items-center text-sm text-[#464C48] hover:text-[#1B4D3E] dark:text-[#98A19B] dark:hover:text-[#58B894] transition-colors whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="mt-8 border-t border-[#E4DDD0] pt-6 dark:border-[#28332E] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-[#626964] dark:text-[#98A19B]">
          <p className="max-w-2xl leading-relaxed">{t.footer.scientificNotice}</p>
          <p className="whitespace-nowrap shrink-0 font-mono-tabular">
            © {new Date().getFullYear()} {t.footer.copyright}
          </p>
        </div>
      </Container>
    </footer>
  );
}
