import { describe, expect, it } from 'vitest';
import { chaveDoCarrinho, mesclarCarrinhos } from './carrinhoUsuario';

describe('chaveDoCarrinho', () => {
  it('separa a sacola de cada dono', () => {
    expect(chaveDoCarrinho('u1')).toBe('saigo:carrinho:u1');
    expect(chaveDoCarrinho('u1')).not.toBe(chaveDoCarrinho('u2'));
  });
});

describe('mesclarCarrinhos', () => {
  it('soma o mesmo produto no mesmo tamanho e mantém os outros itens', () => {
    const resultado = mesclarCarrinhos(
      [{ produtoId: 'p1', tamanho: 'M', quantidade: 1 }],
      [
        { produtoId: 'p1', tamanho: 'M', quantidade: 2 },
        { produtoId: 'p2', tamanho: '38', quantidade: 1 },
      ],
    );
    expect(resultado).toEqual([
      { produtoId: 'p1', tamanho: 'M', quantidade: 3 },
      { produtoId: 'p2', tamanho: '38', quantidade: 1 },
    ]);
  });

  it('não altera as listas originais', () => {
    const base = [{ produtoId: 'p1', tamanho: 'M', quantidade: 1 }];
    mesclarCarrinhos(base, [{ produtoId: 'p1', tamanho: 'M', quantidade: 5 }]);
    expect(base[0]?.quantidade).toBe(1);
  });

  it('com uma das listas vazia, devolve a outra', () => {
    const itens = [{ produtoId: 'p1', tamanho: 'M', quantidade: 2 }];
    expect(mesclarCarrinhos([], itens)).toEqual(itens);
    expect(mesclarCarrinhos(itens, [])).toEqual(itens);
  });
});
