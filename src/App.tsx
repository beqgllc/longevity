import { useCallback, useEffect, useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { ROUTE_PATHS, resolveRouteFromPath } from './config/navigation';
import { PreferencesProvider } from './context/PreferencesContext';
import { AssessmentPage } from './pages/AssessmentPage';
import { DesignSystemPage } from './pages/DesignSystemPage';
import { FaqPage } from './pages/FaqPage';
import { HomePage } from './pages/HomePage';
import { MethodologyPage } from './pages/MethodologyPage';
import { PremiumPage } from './pages/PremiumPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { ResultsPage } from './pages/ResultsPage';
import { SettingsPage } from './pages/SettingsPage';
import { TermsPage } from './pages/TermsPage';
import type { AppRoute } from './types/foundation';

function AppRouter() {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined'
      ? resolveRouteFromPath(window.location.pathname)
      : 'home'
  );

  useEffect(() => {
    const onPopState = () => {
      setRoute(resolveRouteFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    setRoute(nextRoute);
    const nextPath = ROUTE_PATHS[nextRoute] ?? '/';
    if (window.location.pathname !== nextPath) {
      window.history.pushState(null, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const renderPage = () => {
    switch (route) {
      case 'home':
        return <HomePage onNavigate={navigate} />;
      case 'assessment':
        return <AssessmentPage onNavigate={navigate} />;
      case 'results':
        return <ResultsPage onNavigate={navigate} />;
      case 'methodology':
        return <MethodologyPage />;
      case 'premium':
        return <PremiumPage onNavigate={navigate} />;
      case 'faq':
        return <FaqPage />;
      case 'settings':
        return <SettingsPage />;
      case 'privacy':
        return <PrivacyPage />;
      case 'terms':
        return <TermsPage />;
      case 'design-system':
        return <DesignSystemPage />;
    }
  };

  return (
    <AppShell activeRoute={route} onNavigate={navigate}>
      {renderPage()}
    </AppShell>
  );
}

export default function App() {
  return (
    <PreferencesProvider>
      <AppRouter />
    </PreferencesProvider>
  );
}
