import type { ItemCarrinho, Produto } from '../types';

export interface LinhaSacola {
  item: ItemCarrinho;
  produto: Produto;
  limite: number; // estoque atual daquele tamanho
  subtotalCentavos: number;
}

/** Junta cada item da sacola com o produto dele. Some com itens de produtos arquivados ou inexistentes. */
export function montarLinhas(itens: ItemCarrinho[], produtos: Produto[]): LinhaSacola[] {
  const porId = new Map(produtos.map((p) => [p.id, p]));

  return itens.flatMap((item) => {
    const produto = porId.get(item.produtoId);
    if (!produto || produto.arquivado) return [];
    return [
      {
        item,
        produto,
        limite: produto.estoque[item.tamanho] ?? 0,
        subtotalCentavos: produto.precoCentavos * item.quantidade,
      },
    ];
  });
}

export function somarSubtotal(linhas: LinhaSacola[]): number {
  return linhas.reduce((soma, linha) => soma + linha.subtotalCentavos, 0);
}
