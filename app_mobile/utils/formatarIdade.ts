/**
 * Formata idade em meses para exibição legível.
 * Migrado de web_legado/frontend/src/pages/Adocao.jsx e DetalhesGato.jsx
 */
export function formatarIdade(idadeMeses: number): string {
  if (idadeMeses < 12) {
    return `${idadeMeses} ${idadeMeses === 1 ? 'mês' : 'meses'}`;
  }

  const anos = Math.floor(idadeMeses / 12);
  const resto = idadeMeses % 12;
  const textoAnos = anos === 1 ? 'ano' : 'anos';
  const textoMeses = resto === 1 ? 'mês' : 'meses';

  if (resto === 0) {
    return `${anos} ${textoAnos}`;
  }

  return `${anos} ${textoAnos} e ${resto} ${textoMeses}`;
}
