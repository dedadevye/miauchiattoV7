import { StyleSheet, Text, View, ViewStyle } from 'react-native';

import { BorderRadius, MiauchiattoFonts } from '@/constants/theme';
import type { GatoStatus } from '@/types';

export type StatusBadgeProps = {
  status: GatoStatus | string;
  style?: ViewStyle;
};

const BADGE_STYLES: Record<string, { backgroundColor: string; color: string }> = {
  Disponível: { backgroundColor: '#e8f5e9', color: '#2e7d32' },
  Reservado: { backgroundColor: '#fff8e1', color: '#f57f17' },
  Adotado: { backgroundColor: '#ffe1e1', color: '#c62828' },
};

export function StatusBadge({ status, style }: StatusBadgeProps) {
  const palette = BADGE_STYLES[status] ?? BADGE_STYLES['Disponível'];

  return (
    <View style={[styles.badge, { backgroundColor: palette.backgroundColor }, style]}>
      <Text style={[styles.text, { color: palette.color }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
    alignSelf: 'flex-start',
    minWidth: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontFamily: MiauchiattoFonts.sansBold,
    fontSize: 11,
  },
});
