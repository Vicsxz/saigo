import type { ItemCarrinho, Tamanho } from '../types';

type Chave = Pick<ItemCarrinho, 'produtoId' | 'tamanho'>;

/** Mesmo produto no mesmo tamanho = mesma linha da sacola. */
function mesmoItem(a: Chave, b: Chave): boolean {
  return a.produtoId === b.produtoId && a.tamanho === b.tamanho;
}

export function quantidadeNoCarrinho(
  itens: ItemCarrinho[],
  produtoId: string,
  tamanho: Tamanho,
): number {
  return itens.find((i) => mesmoItem(i, { produtoId, tamanho }))?.quantidade ?? 0;
}

/** Soma ao que já existe, sem passar do limite (estoque daquele tamanho). */
export function adicionarItem(
  itens: ItemCarrinho[],
  novo: ItemCarrinho,
  limite: number,
): ItemCarrinho[] {
  const atual = quantidadeNoCarrinho(itens, novo.produtoId, novo.tamanho);
  const quantidade = Math.min(atual + novo.quantidade, limite);

  if (quantidade <= 0) return removerItem(itens, novo.produtoId, novo.tamanho);
  if (atual === 0) return [...itens, { ...novo, quantidade }];
  return itens.map((i) => (mesmoItem(i, novo) ? { ...i, quantidade } : i));
}

/** Troca a quantidade; zero ou menos remove a linha. */
export function alterarQuantidade(
  itens: ItemCarrinho[],
  produtoId: string,
  tamanho: Tamanho,
  quantidade: number,
  limite: number,
): ItemCarrinho[] {
  const nova = Math.min(quantidade, limite);
  if (nova <= 0) return removerItem(itens, produtoId, tamanho);
  return itens.map((i) => (mesmoItem(i, { produtoId, tamanho }) ? { ...i, quantidade: nova } : i));
}

export function removerItem(
  itens: ItemCarrinho[],
  produtoId: string,
  tamanho: Tamanho,
): ItemCarrinho[] {
  return itens.filter((i) => !mesmoItem(i, { produtoId, tamanho }));
}

export function contarItens(itens: ItemCarrinho[]): number {
  return itens.reduce((soma, i) => soma + i.quantidade, 0);
}

/** Confere se um valor desconhecido (ex.: lido do localStorage) é um item válido. */
export function ehItemCarrinho(valor: unknown): valor is ItemCarrinho {
  if (typeof valor !== 'object' || valor === null) return false;
  const v = valor as Record<string, unknown>;
  return (
    typeof v.produtoId === 'string' &&
    typeof v.tamanho === 'string' &&
    typeof v.quantidade === 'number' &&
    Number.isInteger(v.quantidade) &&
    v.quantidade > 0
  );
}
