import type { ItemCarrinho } from '../types';
import { adicionarItem } from './carrinho';

/** Dono da sacola de quem ainda não entrou em nenhuma conta. */
export const DONO_VISITANTE = 'visitante';

const PREFIXO = 'saigo:carrinho:';

export function chaveDoCarrinho(dono: string): string {
  return `${PREFIXO}${dono}`;
}

/**
 * Soma `extra` em `base`, sem limite de estoque: a sacola e o checkout já avisam
 * quando a quantidade passa do que existe.
 */
export function mesclarCarrinhos(base: ItemCarrinho[], extra: ItemCarrinho[]): ItemCarrinho[] {
  return extra.reduce((acumulado, item) => adicionarItem(acumulado, item, Infinity), base);
}
