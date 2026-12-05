import React from 'react';
import { MotionConfig } from 'motion/react';
import { usePreferences } from '../../context/PreferencesContext';
import type { AppRoute } from '../../types/foundation';
import { Footer } from './Footer';
import { TopBar } from './TopBar';

interface AppShellProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  children: React.ReactNode;
}

export function AppShell({ activeRoute, onNavigate, children }: AppShellProps) {
  const { preferences } = usePreferences();

  return (
    <MotionConfig reducedMotion={preferences.motion === 'reduce' ? 'always' : 'user'}>
      <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1A1D1B] dark:bg-[#0D100F] dark:text-[#F3F1EB]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-[#1B4D3E] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[#FAF7F2] dark:focus:bg-[#58B894] dark:focus:text-[#0A1410]"
        >
          Skip to main content
        </a>

        <TopBar activeRoute={activeRoute} onNavigate={onNavigate} />

        <main id="main-content" className="flex-1" tabIndex={-1}>
          {children}
        </main>

        <Footer onNavigate={onNavigate} />
      </div>
    </MotionConfig>
  );
}
