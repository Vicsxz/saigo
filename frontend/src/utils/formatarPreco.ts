const formatador = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

/** Recebe o preço em centavos (inteiro) e devolve no formato "R$ 1.299,90". */
export function formatarPreco(centavos: number): string {
  return formatador.format(centavos / 100);
}
