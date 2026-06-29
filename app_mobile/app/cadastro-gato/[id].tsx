import { useLocalSearchParams } from 'expo-router';

import { GatoFormScreen } from '@/components/screens/GatoFormScreen';

/** Rota de edição de gato. Lógica completa em GatoFormScreen. */
export default function EditarGato() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return <GatoFormScreen gatoId={id} />;
}
