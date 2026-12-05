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
    <header className="sticky top-0 z-40 border-b border-[#E4DDD0] bg-[#FAF7F2]/92 backdrop-blur-md dark:border-[#28332E] dark:bg-[#0D100F]/92">
      <Container>
        <div className="flex h-16 items-center justify-between gap-6">
          {/* Zone 1: Single-element editorial brand wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleSelect('home');
            }}
            className="font-display text-xl font-semibold tracking-tight text-[#1A1D1B] dark:text-[#F3F1EB] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B4D3E] dark:focus-visible:outline-[#58B894] rounded"
          >
            {t.brandName}
          </a>

          {/* Zone 2: Concise single-line navigation links */}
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
                  className={`text-sm font-medium whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B4D3E] dark:focus-visible:outline-[#58B894] rounded-sm ${
                    isActive
                      ? 'border-[#1B4D3E] text-[#1A1D1B] dark:border-[#58B894] dark:text-[#F3F1EB]'
                      : 'border-transparent text-[#464C48] hover:text-[#1A1D1B] hover:border-[#D5CCBC] dark:text-[#C9CEC8] dark:hover:text-[#F3F1EB] dark:hover:border-[#394840]'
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
              className="inline-flex md:hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#464C48] hover:bg-[#F2EDE4] hover:text-[#1A1D1B] dark:text-[#C9CEC8] dark:hover:bg-[#1B221F] focus-visible:outline-2 focus-visible:outline-[#1B4D3E] dark:focus-visible:outline-[#58B894]"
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
          className="md:hidden border-t border-[#E4DDD0] bg-[#FAF7F2] dark:border-[#28332E] dark:bg-[#141917]"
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
                    className={`min-h-[44px] flex items-center px-3 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#E9F2EE] text-[#1B4D3E] dark:bg-[#1B2B24] dark:text-[#58B894]'
                        : 'text-[#464C48] hover:bg-[#F2EDE4]/80 dark:text-[#C9CEC8] dark:hover:bg-[#1B221F]'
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
