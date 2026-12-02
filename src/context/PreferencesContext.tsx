import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type {
  MotionPreference,
  ResolvedTheme,
  SupportedLanguage,
  TextScale,
  ThemePreference,
  UserPreferences,
} from '../types/foundation';

const STORAGE_KEY = 'ltl_user_preferences_v1';

const DEFAULT_PREFERENCES: UserPreferences = {
  language: 'en',
  theme: 'auto',
  textScale: 'standard',
  motion: 'auto',
  highContrast: false,
};

interface PreferencesContextValue {
  preferences: UserPreferences;
  resolvedTheme: ResolvedTheme;
  setLanguage: (language: SupportedLanguage) => void;
  setTheme: (theme: ThemePreference) => void;
  setTextScale: (textScale: TextScale) => void;
  setMotion: (motion: MotionPreference) => void;
  setHighContrast: (highContrast: boolean) => void;
  resetPreferences: () => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function readStoredPreferences(): UserPreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      language:
        parsed.language && ['en', 'es', 'fr', 'zh-CN', 'ru'].includes(parsed.language)
          ? parsed.language
          : DEFAULT_PREFERENCES.language,
      theme:
        parsed.theme && ['auto', 'light', 'dark'].includes(parsed.theme)
          ? parsed.theme
          : DEFAULT_PREFERENCES.theme,
      textScale:
        parsed.textScale && ['standard', 'large', 'xlarge'].includes(parsed.textScale)
          ? parsed.textScale
          : DEFAULT_PREFERENCES.textScale,
      motion:
        parsed.motion && ['auto', 'reduce'].includes(parsed.motion)
          ? parsed.motion
          : DEFAULT_PREFERENCES.motion,
      highContrast: Boolean(parsed.highContrast),
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [preferences, setPreferences] = useState<UserPreferences>(readStoredPreferences);
  const [systemDark, setSystemDark] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  const resolvedTheme: ResolvedTheme = useMemo(() => {
    if (preferences.theme === 'auto') {
      return systemDark ? 'dark' : 'light';
    }
    return preferences.theme;
  }, [preferences.theme, systemDark]);

  useEffect(() => {
    const root = document.documentElement;
    if (resolvedTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.lang = preferences.language;
    root.setAttribute('data-text-scale', preferences.textScale);
    root.setAttribute('data-reduced-motion', preferences.motion);
    root.setAttribute('data-high-contrast', preferences.highContrast ? 'true' : 'false');

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // Ignore storage quota errors in restricted browsing contexts
    }
  }, [preferences, resolvedTheme]);

  const value = useMemo<PreferencesContextValue>(
    () => ({
      preferences,
      resolvedTheme,
      setLanguage: (language) => setPreferences((prev) => ({ ...prev, language })),
      setTheme: (theme) => setPreferences((prev) => ({ ...prev, theme })),
      setTextScale: (textScale) => setPreferences((prev) => ({ ...prev, textScale })),
      setMotion: (motion) => setPreferences((prev) => ({ ...prev, motion })),
      setHighContrast: (highContrast) => setPreferences((prev) => ({ ...prev, highContrast })),
      resetPreferences: () => setPreferences(DEFAULT_PREFERENCES),
    }),
    [preferences, resolvedTheme]
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used within PreferencesProvider');
  }
  return ctx;
}
