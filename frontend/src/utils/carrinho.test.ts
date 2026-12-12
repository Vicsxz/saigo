import { describe, expect, it } from 'vitest';
import type { ItemCarrinho } from '../types';
import {
  adicionarItem,
  alterarQuantidade,
  contarItens,
  ehItemCarrinho,
  quantidadeNoCarrinho,
  removerItem,
} from './carrinho';

const jaquetaM: ItemCarrinho = { produtoId: 'p1', tamanho: 'M', quantidade: 1 };

describe('adicionarItem', () => {
  it('cria uma linha nova', () => {
    expect(adicionarItem([], jaquetaM, 5)).toEqual([jaquetaM]);
  });

  it('soma na linha existente do mesmo produto e tamanho', () => {
    const itens = adicionarItem([jaquetaM], jaquetaM, 5);
    expect(itens).toEqual([{ ...jaquetaM, quantidade: 2 }]);
  });

  it('trata outro tamanho como outra linha', () => {
    const jaquetaG = { ...jaquetaM, tamanho: 'G' };
    expect(adicionarItem([jaquetaM], jaquetaG, 5)).toHaveLength(2);
  });

  it('não passa do estoque', () => {
    const itens = adicionarItem([{ ...jaquetaM, quantidade: 2 }], jaquetaM, 2);
    expect(quantidadeNoCarrinho(itens, 'p1', 'M')).toBe(2);
  });

  it('não altera o array original', () => {
    const original = [jaquetaM];
    adicionarItem(original, jaquetaM, 5);
    expect(original).toEqual([jaquetaM]);
  });
});

describe('alterarQuantidade e removerItem', () => {
  it('troca a quantidade respeitando o limite', () => {
    const itens = alterarQuantidade([jaquetaM], 'p1', 'M', 10, 3);
    expect(quantidadeNoCarrinho(itens, 'p1', 'M')).toBe(3);
  });

  it('remove quando a quantidade chega a zero', () => {
    expect(alterarQuantidade([jaquetaM], 'p1', 'M', 0, 3)).toEqual([]);
  });

  it('remove só a linha certa', () => {
    const jaquetaG = { ...jaquetaM, tamanho: 'G' };
    expect(removerItem([jaquetaM, jaquetaG], 'p1', 'M')).toEqual([jaquetaG]);
  });
});

describe('contarItens', () => {
  it('soma as quantidades de todas as linhas', () => {
    expect(
      contarItens([
        { ...jaquetaM, quantidade: 2 },
        { ...jaquetaM, tamanho: 'G' },
      ]),
    ).toBe(3);
  });
});

describe('ehItemCarrinho', () => {
  it('aceita item válido', () => {
    expect(ehItemCarrinho(jaquetaM)).toBe(true);
  });

  it('recusa dados corrompidos', () => {
    expect(ehItemCarrinho(null)).toBe(false);
    expect(ehItemCarrinho({ produtoId: 'p1', tamanho: 'M' })).toBe(false);
    expect(ehItemCarrinho({ ...jaquetaM, quantidade: -1 })).toBe(false);
    expect(ehItemCarrinho({ ...jaquetaM, quantidade: 1.5 })).toBe(false);
  });
});
