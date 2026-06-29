import { Pressable, StyleSheet, Text } from 'react-native';

import { BorderRadius } from '@/constants/theme';
import { useTheme } from '@/contexts/ThemeContext';

export type ThemeToggleButtonProps = {
  darkMode?: boolean;
  onToggle?: () => void;
};

/** Equivalente ao botão `.btn-tema` da Navbar web. */
export function ThemeToggleButton({ darkMode, onToggle }: ThemeToggleButtonProps) {
  const { isDark, toggleTheme, colors } = useTheme();
  const activeDark = darkMode ?? isDark;
  const handleToggle = onToggle ?? toggleTheme;

  return (
    <Pressable
      onPress={handleToggle}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: pressed ? colors.rosaClaro : colors.begeEscuro,
          borderColor: pressed ? colors.rosa : colors.marromClaro,
        },
      ]}>
      <Text style={styles.icon}>{activeDark ? '☀️' : '🌙'}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 18,
  },
});
