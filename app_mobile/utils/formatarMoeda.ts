/**
 * Utilitários de formatação de preço em BRL.
 * Migrado de web_legado/frontend/src/pages/CadastroProdutos.jsx
 */

/** Máscara de moeda enquanto o usuário digita (ex.: "R$ 12,34"). */
export function formatarMoeda(valor: string): string {
  const numero = valor.replace(/\D/g, '');

  return (Number(numero) / 100).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

/** Converte valor numérico do banco para string formatada. */
export function formatarPrecoBanco(valor: number | string): string {
  return Number(valor).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

/** Converte string formatada (R$ 1.234,56) para número. */
export function parsePrecoMoeda(precoFormatado: string): number {
  return Number(
    precoFormatado.replace('R$', '').replace(/\./g, '').replace(',', '.').trim(),
  );
}

/** Formata preço para exibição em listagens (ex.: cardápio). */
export function formatarPrecoExibicao(preco: number): string {
  return preco.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
