export interface Ponto {
  x: number;
  y: number;
}

function arredondar(valor: number): number {
  return Math.round(valor * 100) / 100;
}

/** Posição de cada valor num gráfico de linha. O maior valor fica no topo (com `margemTopo`). */
export function pontosDoGrafico(
  valores: number[],
  largura: number,
  altura: number,
  margemTopo = 8,
): Ponto[] {
  const maximo = Math.max(0, ...valores);
  const passo = valores.length > 1 ? largura / (valores.length - 1) : 0;
  return valores.map((valor, i) => ({
    x: i * passo,
    y: maximo > 0 ? altura - (valor / maximo) * (altura - margemTopo) : altura,
  }));
}

/** Linha suave que passa por todos os pontos: curvas com tangente horizontal em cada ponto. */
export function caminhoSuave(pontos: Ponto[]): string {
  const [primeiro, ...resto] = pontos;
  if (!primeiro) return '';

  let caminho = `M ${arredondar(primeiro.x)} ${arredondar(primeiro.y)}`;
  let anterior = primeiro;
  for (const ponto of resto) {
    const meio = arredondar((anterior.x + ponto.x) / 2);
    caminho += ` C ${meio} ${arredondar(anterior.y)} ${meio} ${arredondar(ponto.y)} ${arredondar(ponto.x)} ${arredondar(ponto.y)}`;
    anterior = ponto;
  }
  return caminho;
}
