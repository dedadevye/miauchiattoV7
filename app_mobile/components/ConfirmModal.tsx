import {
  Modal,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { BorderRadius, MiauchiattoFonts } from '@/constants/theme';
import { useTheme } from '@/contexts/ThemeContext';

import { AppButton } from './AppButton';

export type ConfirmModalProps = {
  aberto: boolean;
  titulo: string;
  mensagem: string;
  onConfirm: () => void;
  onCancel: () => void;
  /** Texto do botão de confirmação. Padrão web: "Excluir" */
  confirmLabel?: string;
};

export function ConfirmModal({
  aberto,
  titulo,
  mensagem,
  onConfirm,
  onCancel,
  confirmLabel = 'Excluir',
}: ConfirmModalProps) {
  const { colors } = useTheme();

  return (
    <Modal
      visible={aberto}
      transparent
      animationType="fade"
      onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View
          style={[
            styles.modal,
            { backgroundColor: colors.branco },
          ]}>
          <Text style={[styles.title, { color: colors.texto }]}>{titulo}</Text>
          <Text style={[styles.message, { color: colors.subtexto }]}>{mensagem}</Text>

          <View style={styles.actions}>
            <AppButton variant="cancelar" onPress={onCancel}>
              Cancelar
            </AppButton>
            <AppButton variant="excluir" onPress={onConfirm}>
              {confirmLabel}
            </AppButton>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modal: {
    width: '100%',
    maxWidth: 420,
    borderRadius: BorderRadius.lg,
    padding: 28,
  },
  title: {
    fontFamily: MiauchiattoFonts.serif,
    fontSize: 22,
    marginBottom: 10,
  },
  message: {
    fontFamily: MiauchiattoFonts.sans,
    fontSize: 14,
    lineHeight: 21,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 24,
  },
});
