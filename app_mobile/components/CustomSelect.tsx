import { FontAwesome5 } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';

import { BorderRadius, MiauchiattoFonts } from '@/constants/theme';
import { useTheme } from '@/contexts/ThemeContext';

export type CustomSelectProps = {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  style?: ViewStyle;
  /** Exibe opção "Todos" que limpa o filtro. Padrão: true */
  showAllOption?: boolean;
};

export function CustomSelect({
  label,
  options,
  value,
  onChange,
  style,
  showAllOption = true,
}: CustomSelectProps) {
  const { colors } = useTheme();
  const [aberto, setAberto] = useState(false);
  const filled = value.length > 0;

  function handleSelect(option: string) {
    onChange(option);
    setAberto(false);
  }

  return (
    <View style={[styles.wrapper, style]}>
      <Pressable
        onPress={() => setAberto(true)}
        style={[
          styles.select,
          {
            borderColor: aberto || filled ? colors.rosa : colors.marromClaro,
            backgroundColor: colors.bege,
          },
        ]}>
        {filled ? (
          <Text style={[styles.selectedValue, { color: colors.rosa }]}>{value}</Text>
        ) : null}

        <Text
          style={[
            filled || aberto ? styles.labelFloated : styles.labelDefault,
            { color: filled || aberto ? colors.rosa : colors.subtexto },
          ]}>
          {label}
        </Text>

        <FontAwesome5
          name="paw"
          size={16}
          color={aberto || filled ? colors.rosa : colors.subtexto}
          style={styles.arrow}
        />
      </Pressable>

      <Modal
        visible={aberto}
        transparent
        animationType="fade"
        onRequestClose={() => setAberto(false)}>
        <View style={styles.overlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setAberto(false)} />
          <View
            style={[styles.optionsList, { backgroundColor: colors.bege, borderColor: colors.marromClaro }]}>
            <ScrollView bounces={false}>
              {showAllOption ? (
                <Pressable
                  onPress={() => handleSelect('')}
                  style={({ pressed }) => [
                    styles.option,
                    pressed && { backgroundColor: colors.rosaClaro },
                  ]}>
                  <Text style={[styles.optionText, { color: colors.rosa }]}>Todos</Text>
                </Pressable>
              ) : null}

              {options.map((option) => {
                const selected = value === option;

                return (
                  <Pressable
                    key={option}
                    onPress={() => handleSelect(option)}
                    style={({ pressed }) => [
                      styles.option,
                      (selected || pressed) && { backgroundColor: colors.rosaClaro },
                    ]}>
                    <Text
                      style={[
                        styles.optionText,
                        { color: colors.rosa },
                        selected && styles.optionSelected,
                      ]}>
                      {option}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  select: {
    position: 'relative',
    width: '100%',
    height: 56,
    borderWidth: 2,
    borderRadius: 18,
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  selectedValue: {
    fontFamily: MiauchiattoFonts.sans,
    fontSize: 14,
    marginTop: 8,
  },
  labelDefault: {
    position: 'absolute',
    left: 14,
    fontFamily: MiauchiattoFonts.sans,
    fontSize: 14,
  },
  labelFloated: {
    position: 'absolute',
    left: 14,
    top: 6,
    fontFamily: MiauchiattoFonts.sans,
    fontSize: 12,
  },
  arrow: {
    position: 'absolute',
    right: 14,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
    justifyContent: 'center',
    padding: 24,
  },
  optionsList: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    maxHeight: 320,
    overflow: 'hidden',
  },
  option: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  optionText: {
    fontFamily: MiauchiattoFonts.sans,
    fontSize: 14,
  },
  optionSelected: {
    fontFamily: MiauchiattoFonts.sansBold,
  },
});
