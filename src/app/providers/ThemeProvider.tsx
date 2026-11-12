import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { APP_CONFIG } from '@/shared/config/app';
import { useMediaQuery } from '@/shared/hooks/useMediaQuery';
import { THEME_PREFERENCES, ThemeContext, type ThemePreference } from '@/shared/hooks/useTheme';

const STORAGE_KEY = APP_CONFIG.storageKeys.theme;

const readStoredPreference = (): ThemePreference => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return THEME_PREFERENCES.includes(stored as ThemePreference) ? (stored as ThemePreference) : 'system';
  } catch {
    return 'system';
  }
};

/**
 * Applies the theme as <html data-theme="light|dark">. All colours switch through
 * CSS variables, so components never branch on the theme themselves.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>(readStoredPreference);
  const systemPrefersDark = useMediaQuery('(prefers-color-scheme: dark)');
  const theme = preference === 'system' ? (systemPrefersDark ? 'dark' : 'light') : preference;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage unavailable — keep in-memory preference */
    }
  }, []);

  const toggleTheme = useCallback(
    () => setPreference(theme === 'dark' ? 'light' : 'dark'),
    [theme, setPreference],
  );

  const value = useMemo(
    () => ({ preference, theme, setPreference, toggleTheme }),
    [preference, theme, setPreference, toggleTheme],
  );

  return <ThemeContext value={value}>{children}</ThemeContext>;
}
