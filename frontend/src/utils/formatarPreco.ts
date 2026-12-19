const formatador = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

/** Recebe o preço em centavos (inteiro) e devolve no formato "R$ 1.299,90". */
export function formatarPreco(centavos: number): string {
  return formatador.format(centavos / 100);
}

const formatadorCompacto = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  notation: 'compact',
  maximumFractionDigits: 1,
});

/** Versão curta para eixos de gráfico: 120000 centavos vira "R$ 1,2 mil". */
export function formatarPrecoCompacto(centavos: number): string {
  return formatadorCompacto.format(centavos / 100);
}
