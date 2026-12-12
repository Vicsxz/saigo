import type { Produto, Tamanho } from '../types';

/** Tamanhos com pelo menos 1 unidade. */
export function tamanhosDisponiveis(produto: Pick<Produto, 'estoque'>): Tamanho[] {
  return Object.entries(produto.estoque)
    .filter(([, quantidade]) => quantidade > 0)
    .map(([tamanho]) => tamanho);
}

/** Soma de todas as unidades, de todos os tamanhos. */
export function estoqueTotal(produto: Pick<Produto, 'estoque'>): number {
  return Object.values(produto.estoque).reduce((soma, quantidade) => soma + quantidade, 0);
}

export function estaEsgotado(produto: Pick<Produto, 'estoque'>): boolean {
  return estoqueTotal(produto) === 0;
}
