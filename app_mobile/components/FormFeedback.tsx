import { StyleSheet, Text, View, ViewStyle } from 'react-native';

import { MiauchiattoFonts } from '@/constants/theme';

export type FormFeedbackProps = {
  type: 'erro' | 'sucesso';
  message: string;
  style?: ViewStyle;
};

/** Mensagens de `.erro-login` e `.sucesso-login` dos formulários web. */
export function FormFeedback({ type, message, style }: FormFeedbackProps) {
  if (!message) return null;

  return (
    <Text
      style={[
        styles.base,
        type === 'erro' ? styles.erro : styles.sucesso,
        style,
      ]}>
      {message}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    fontFamily: MiauchiattoFonts.sansBold,
    fontSize: 14,
    textAlign: 'center',
    marginVertical: 4,
  },
  erro: {
    color: '#d32f2f',
  },
  sucesso: {
    color: '#2e7d32',
  },
});
