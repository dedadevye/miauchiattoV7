import {
  DarkTheme,
  DefaultTheme,
  type Theme as NavigationTheme,
} from '@react-navigation/native';

import { Colors, type ThemeMode } from '@/constants/theme';

/** Adapta a paleta Miauchiatto ao tema do React Navigation. */
export function buildNavigationTheme(mode: ThemeMode): NavigationTheme {
  const palette = Colors[mode];
  const base = mode === 'dark' ? DarkTheme : DefaultTheme;

  return {
    ...base,
    colors: {
      ...base.colors,
      primary: palette.rosa,
      background: palette.bege,
      card: palette.begeEscuro,
      text: palette.texto,
      border: palette.marromClaro,
      notification: palette.rosa,
    },
  };
}
