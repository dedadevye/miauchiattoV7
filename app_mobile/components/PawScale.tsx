import { FontAwesome5 } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { MiauchiattoFonts } from '@/constants/theme';
import { useTheme } from '@/contexts/ThemeContext';

export type PawScaleProps = {
  /** Título exibido acima (modo interativo). */
  titulo?: string;
  valor: number;
  /** Se informado, patinhas são clicáveis (CadastroGatos). */
  setValor?: (value: number) => void;
  /** Modo somente leitura (DetalhesGato). */
  readonly?: boolean;
  /** `md` = 28px (formulário), `sm` = 22px (detalhes). */
  size?: 'sm' | 'md';
  style?: ViewStyle;
};

const PAW_LEVELS = [1, 2, 3, 4, 5] as const;

export function PawScale({
  titulo,
  valor,
  setValor,
  readonly = false,
  size = 'md',
  style,
}: PawScaleProps) {
  const { colors } = useTheme();
  const iconSize = size === 'sm' ? 22 : 28;
  const isInteractive = !readonly && !!setValor;

  return (
    <View style={[size === 'md' ? styles.group : styles.inlineGroup, style]}>
      {titulo ? (
        <Text style={[styles.title, { color: colors.texto }]}>{titulo}</Text>
      ) : null}

      <View style={styles.scale}>
        {PAW_LEVELS.map((level) => {
          const active = isInteractive ? valor >= level : level <= valor;
          const inactiveColor = size === 'sm' ? '#d9d9d9' : colors.marromClaro;

          const icon = (
            <FontAwesome5
              name="paw"
              size={iconSize}
              color={active ? colors.rosa : inactiveColor}
            />
          );

          if (isInteractive) {
            return (
              <Pressable
                key={level}
                onPress={() => setValor?.(level)}
                hitSlop={6}
                style={({ pressed }) => pressed && styles.pawPressed}>
                {icon}
              </Pressable>
            );
          }

          return <View key={level}>{icon}</View>;
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    width: '100%',
    maxWidth: '100%',
    alignItems: 'center',
    gap: 12,
    marginVertical: 8,
  },
  inlineGroup: {
    gap: 6,
  },
  title: {
    fontFamily: MiauchiattoFonts.sans,
    fontSize: 14,
  },
  scale: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  pawPressed: {
    transform: [{ scale: 1.15 }],
  },
});
