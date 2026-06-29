import { Pressable, StyleSheet, Text, TextStyle, ViewStyle } from 'react-native';

import { BorderRadius, MiauchiattoFonts, type ThemeColors } from '@/constants/theme';
import { useTheme } from '@/contexts/ThemeContext';

export type AppButtonVariant =
  | 'primary'
  | 'cardapio'
  | 'adocao'
  | 'navbar'
  | 'login-navbar'
  | 'cancelar'
  | 'excluir';

export type AppButtonProps = {
  children: string;
  onPress: () => void;
  variant?: AppButtonVariant;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
};

export function AppButton({
  children,
  onPress,
  variant = 'primary',
  disabled = false,
  style,
  textStyle,
}: AppButtonProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        getVariantStyle(variant, colors, pressed),
        disabled && styles.disabled,
        style,
      ]}>
      <Text
        style={[
          styles.text,
          getTextStyle(variant, colors),
          textStyle,
        ]}>
        {children}
      </Text>
    </Pressable>
  );
}

function getVariantStyle(
  variant: AppButtonVariant,
  colors: ThemeColors,
  pressed: boolean,
): ViewStyle {
  switch (variant) {
    case 'cardapio':
      return {
        backgroundColor: pressed ? colors.marrom : colors.rosa,
        borderWidth: 0,
      };
    case 'adocao':
      return {
        backgroundColor: pressed ? colors.rosaClaro : 'transparent',
        borderWidth: 1.5,
        borderColor: pressed ? colors.rosa : colors.marromClaro,
      };
    case 'navbar':
      return {
        backgroundColor: pressed ? colors.marromClaro : colors.begeEscuro,
        borderWidth: 1,
        borderColor: colors.marromMeio,
      };
    case 'login-navbar':
      return {
        backgroundColor: pressed ? colors.begeEscuro : 'transparent',
        borderWidth: 1,
        borderColor: colors.marromMeio,
      };
    case 'cancelar':
      return {
        backgroundColor: '#f2f2f2',
        borderWidth: 0,
      };
    case 'excluir':
      return {
        backgroundColor: '#dc2626',
        borderWidth: 0,
      };
    case 'primary':
    default:
      return {
        backgroundColor: pressed ? colors.marrom : colors.marromClaro,
        borderWidth: 1,
        borderColor: colors.marromMeio,
      };
  }
}

function getTextStyle(variant: AppButtonVariant, colors: ThemeColors): TextStyle {
  switch (variant) {
    case 'cardapio':
    case 'excluir':
      return { color: colors.branco };
    case 'adocao':
      return { color: colors.marrom };
    case 'navbar':
      return { color: colors.marromMeio };
    case 'cancelar':
      return { color: colors.texto };
    case 'primary':
    case 'login-navbar':
    default:
      return { color: colors.texto };
  }
}

const styles = StyleSheet.create({
  base: {
    borderRadius: BorderRadius.md,
    paddingHorizontal: 24,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontFamily: MiauchiattoFonts.sansBold,
    fontSize: 14,
  },
  disabled: {
    opacity: 0.5,
  },
});
