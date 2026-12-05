import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { PRIMARY_NAV_ITEMS } from '../../config/navigation';
import { usePreferences } from '../../context/PreferencesContext';
import { Button, Container } from '../../design-system/primitives';
import { TRANSLATIONS } from '../../i18n/translations';
import type { AppRoute } from '../../types/foundation';

interface TopBarProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

export function TopBar({ activeRoute, onNavigate }: TopBarProps) {
  const { preferences } = usePreferences();
  const t = TRANSLATIONS[preferences.language];
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelect = (route: AppRoute) => {
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-[#FAFBFD]/95 backdrop-blur-md dark:border-slate-800 dark:bg-[#090B10]/95">
      <Container>
        <div className="flex h-14 sm:h-16 items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleSelect('home');
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded"
          >
            {t.brandName}
          </a>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6"
          >
            {PRIMARY_NAV_ITEMS.map((item) => {
              const isActive = activeRoute === item.route;
              return (
                <a
                  key={item.route}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelect(item.route);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded-sm ${
                    isActive
                      ? 'border-blue-700 text-slate-950 dark:border-blue-400 dark:text-white'
                      : 'border-transparent text-slate-600 hover:text-slate-950 hover:border-slate-300 dark:text-slate-300 dark:hover:text-white dark:hover:border-slate-700'
                  }`}
                >
                  {t.nav[item.labelKey]}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action CTA + mobile drawer trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:block">
              <Button
                variant="primary"
                onClick={() => handleSelect('assessment')}
              >
                {t.nav.startAssessment}
              </Button>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
              className="inline-flex md:hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </Container>

      {mobileMenuOpen && (
        <div
          id="mobile-navigation-drawer"
          className="md:hidden border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#10141D]"
        >
          <Container className="py-3 space-y-1">
            <nav aria-label="Mobile navigation" className="flex flex-col">
              {PRIMARY_NAV_ITEMS.map((item) => {
                const isActive = activeRoute === item.route;
                return (
                  <a
                    key={item.route}
                    href={item.path}
                    onClick={(e) => {
                      e.preventDefault();
                      handleSelect(item.route);
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={`min-h-[44px] flex items-center px-3 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-slate-100 text-slate-950 dark:bg-slate-800 dark:text-white'
                        : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    {t.nav[item.labelKey]}
                  </a>
                );
              })}
            </nav>
            <div className="pt-2 pb-1">
              <Button
                variant="primary"
                className="w-full"
                onClick={() => handleSelect('assessment')}
              >
                {t.nav.startAssessment}
              </Button>
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
