import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { BorderRadius, MiauchiattoFonts } from '@/constants/theme';
import { useTheme } from '@/contexts/ThemeContext';

export type StatusOptionGroupProps = {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  style?: ViewStyle;
};

/** Grupo de botões `.status-group` / `.status-btn` do CadastroGatos web. */
export function StatusOptionGroup({
  label,
  options,
  value,
  onChange,
  style,
}: StatusOptionGroupProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.group, style]}>
      <Text style={[styles.label, { color: colors.texto }]}>{label}</Text>

      <View style={styles.options}>
        {options.map((option) => {
          const active = value === option;

          return (
            <Pressable
              key={option}
              onPress={() => onChange(option)}
              style={[
                styles.button,
                {
                  backgroundColor: active ? colors.rosa : colors.begeEscuro,
                  borderColor: colors.marromClaro,
                },
              ]}>
              <Text
                style={[
                  styles.buttonText,
                  { color: active ? colors.branco : colors.texto },
                ]}>
                {option}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    width: '100%',
    marginVertical: 8,
  },
  label: {
    fontFamily: MiauchiattoFonts.sans,
    fontSize: 14,
    marginBottom: 8,
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  button: {
    flexGrow: 1,
    flexBasis: '30%',
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontFamily: MiauchiattoFonts.sans,
    fontSize: 13,
    textAlign: 'center',
  },
});
