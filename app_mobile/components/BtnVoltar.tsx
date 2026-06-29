import { FontAwesome5 } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BorderRadius, MiauchiattoFonts } from '@/constants/theme';
import { useTheme } from '@/contexts/ThemeContext';

export type BtnVoltarProps = {
  /** Rota de destino. Padrão web: "/" */
  href?: Href;
  /** Callback customizado (tem prioridade sobre href). */
  onPress?: () => void;
  /** Variante visual — equivalente a `.btn-voltar.excluir` */
  variant?: 'default' | 'excluir';
  label?: string;
  style?: object;
};

export function BtnVoltar({
  href = '/',
  onPress,
  variant = 'default',
  label = 'Voltar',
  style,
}: BtnVoltarProps) {
  const router = useRouter();
  const { colors } = useTheme();

  function handlePress() {
    if (onPress) {
      onPress();
      return;
    }

    router.push(href);
  }

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: pressed
            ? variant === 'excluir'
              ? colors.rosa
              : colors.marromClaro
            : colors.begeEscuro,
          borderColor: colors.marromClaro,
        },
        variant === 'excluir' && styles.excluir,
        style,
      ]}>
      <FontAwesome5 name="arrow-left" size={12} color={colors.marrom} />
      <Text style={[styles.label, { color: colors.marrom }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginBottom: 30,
  },
  excluir: {},
  label: {
    fontFamily: MiauchiattoFonts.sansBold,
    fontSize: 14,
  },
});
