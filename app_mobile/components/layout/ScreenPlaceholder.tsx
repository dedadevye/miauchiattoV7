import { StyleSheet, Text, View } from 'react-native';

import { MiauchiattoFonts } from '@/constants/theme';
import { useTheme } from '@/contexts/ThemeContext';

type ScreenPlaceholderProps = {
  title: string;
  subtitle?: string;
};

/**
 * Placeholder temporário enquanto as telas são migradas (Fase 1+).
 */
export function ScreenPlaceholder({ title, subtitle }: ScreenPlaceholderProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.bege }]}>
      <Text style={[styles.title, { color: colors.texto }]}>{title}</Text>
      {subtitle ? (
        <Text style={[styles.subtitle, { color: colors.subtexto }]}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontFamily: MiauchiattoFonts.serif,
    fontSize: 28,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: MiauchiattoFonts.sans,
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
});
