import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import { Colors, type ThemeColors, type ThemeMode } from '@/constants/theme';
import { getThemePreference, setThemePreference } from '@/services/storage';

type ThemeContextValue = {
  mode: ThemeMode;
  isDark: boolean;
  colors: ThemeColors;
  isReady: boolean;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: PropsWithChildren) {
  const [mode, setMode] = useState<ThemeMode>('light');
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadTheme() {
      const saved = await getThemePreference();
      if (mounted) {
        setMode(saved);
        setIsReady(true);
      }
    }

    loadTheme();

    return () => {
      mounted = false;
    };
  }, []);

  const setTheme = useCallback((nextMode: ThemeMode) => {
    setMode(nextMode);
    void setThemePreference(nextMode);
  }, []);

  const toggleTheme = useCallback(() => {
    setMode((current) => {
      const nextMode: ThemeMode = current === 'dark' ? 'light' : 'dark';
      void setThemePreference(nextMode);
      return nextMode;
    });
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      isDark: mode === 'dark',
      colors: Colors[mode],
      isReady,
      setTheme,
      toggleTheme,
    }),
    [mode, isReady, setTheme, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error('useTheme deve ser usado dentro de ThemeProvider');
  }

  return context;
}
