import { useLocalSearchParams } from 'expo-router';

import { ProdutoFormScreen } from '@/components/screens/ProdutoFormScreen';

/** Rota de edição de produto. Lógica completa em ProdutoFormScreen. */
export default function EditarProduto() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return <ProdutoFormScreen produtoId={id} />;
}
