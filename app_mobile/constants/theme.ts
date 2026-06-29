/**
 * Design tokens do Miauchiatto — equivalente às variáveis CSS de web_legado/frontend/src/index.css
 */

import { Platform } from 'react-native';

export type ThemeMode = 'light' | 'dark';

type MiauchiattoPalette = {
  bege: string;
  begeEscuro: string;
  rosa: string;
  rosaClaro: string;
  marrom: string;
  marromMeio: string;
  marromClaro: string;
  branco: string;
  texto: string;
  subtexto: string;
};

/** Campos usados pelo template Expo (serão removidos na Fase 0.4). */
type TemplatePalette = {
  tint: string;
  background: string;
  text: string;
  icon: string;
  tabIconDefault: string;
  tabIconSelected: string;
};

export type ThemeColors = MiauchiattoPalette & TemplatePalette;

const miauchiattoLight: MiauchiattoPalette = {
  bege: '#fdf6f0',
  begeEscuro: '#f5e6d8',
  rosa: '#d4847a',
  rosaClaro: '#fce8e0',
  marrom: '#6b3a2a',
  marromMeio: '#a07060',
  marromClaro: '#e8d5c4',
  branco: '#ffffff',
  texto: '#4a2318',
  subtexto: '#9a7060',
};

const miauchiattoDark: MiauchiattoPalette = {
  bege: '#1f1b18',
  begeEscuro: '#2a2522',
  rosa: '#e69b92',
  rosaClaro: '#3a2b2b',
  marrom: '#f4d8c8',
  marromMeio: '#c9a999',
  marromClaro: '#4d4038',
  branco: '#ffffff',
  texto: '#f3e7df',
  subtexto: '#c9b1a4',
};

export const Colors: Record<ThemeMode, ThemeColors> = {
  light: {
    ...miauchiattoLight,
    tint: miauchiattoLight.rosa,
    background: miauchiattoLight.bege,
    text: miauchiattoLight.texto,
    icon: miauchiattoLight.subtexto,
    tabIconDefault: miauchiattoLight.subtexto,
    tabIconSelected: miauchiattoLight.rosa,
  },
  dark: {
    ...miauchiattoDark,
    tint: miauchiattoDark.rosa,
    background: miauchiattoDark.bege,
    text: miauchiattoDark.texto,
    icon: miauchiattoDark.subtexto,
    tabIconDefault: miauchiattoDark.subtexto,
    tabIconSelected: miauchiattoDark.rosa,
  },
};

/** Fontes do Miauchiatto (carregar via expo-font na Fase 0.10). */
export const MiauchiattoFonts = {
  serif: 'PlayfairDisplay_700Bold',
  serifRegular: 'PlayfairDisplay_400Regular',
  sans: 'Lato_400Regular',
  sansBold: 'Lato_700Bold',
} as const;

/** Alias do template Expo — compatibilidade temporária. */
export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
    ...MiauchiattoFonts,
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
    ...MiauchiattoFonts,
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
    ...MiauchiattoFonts,
  },
})!;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const BorderRadius = {
  sm: 12,
  md: 20,
  lg: 24,
  full: 999,
} as const;
