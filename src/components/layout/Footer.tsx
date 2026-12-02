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
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#090B10]">
      <Container className="py-10 sm:py-12">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="max-w-md space-y-2">
            <p className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {t.brandName}
            </p>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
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
                className="min-h-[44px] inline-flex items-center text-sm text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-100 transition-colors whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="mt-8 border-t border-slate-200 pt-6 dark:border-slate-800 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-500 dark:text-slate-400">
          <p className="max-w-2xl leading-relaxed">{t.footer.scientificNotice}</p>
          <p className="whitespace-nowrap shrink-0">
            © {new Date().getFullYear()} {t.footer.copyright}
          </p>
        </div>
      </Container>
    </footer>
  );
}
