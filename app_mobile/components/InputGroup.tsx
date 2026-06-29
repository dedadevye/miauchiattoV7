import { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';

import { BorderRadius, MiauchiattoFonts } from '@/constants/theme';
import { useTheme } from '@/contexts/ThemeContext';

export type InputGroupProps = TextInputProps & {
  label: string;
  containerStyle?: ViewStyle;
};

/**
 * Campo com label flutuante — equivalente a `.input-group` do CSS web.
 */
export function InputGroup({
  label,
  value,
  containerStyle,
  onFocus,
  onBlur,
  ...inputProps
}: InputGroupProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const hasValue = String(value ?? '').length > 0;
  const floated = focused || hasValue;

  return (
    <View style={[styles.container, containerStyle]}>
      <TextInput
        {...inputProps}
        value={value}
        placeholder=""
        placeholderTextColor={colors.subtexto}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        style={[
          styles.input,
          {
            borderColor: focused ? colors.rosa : colors.marromMeio,
            color: colors.texto,
            backgroundColor: focused ? colors.rosaClaro : 'transparent',
          },
        ]}
      />

      <Text
        pointerEvents="none"
        style={[
          styles.label,
          floated ? styles.labelFloated : styles.labelDefault,
          {
            color: floated ? colors.rosa : colors.subtexto,
            backgroundColor: colors.bege,
          },
        ]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    width: '100%',
    maxWidth: '100%',
  },
  input: {
    width: '100%',
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: 14,
    paddingTop: 20,
    paddingBottom: 10,
    fontSize: 14,
    fontFamily: MiauchiattoFonts.sans,
  },
  label: {
    position: 'absolute',
    left: 14,
    fontFamily: MiauchiattoFonts.sans,
  },
  labelDefault: {
    top: '50%',
    marginTop: -8,
    fontSize: 14,
  },
  labelFloated: {
    top: 0,
    fontSize: 12,
  },
});
