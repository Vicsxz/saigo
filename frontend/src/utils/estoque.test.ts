import { describe, expect, it } from 'vitest';
import { estaEsgotado, estoqueTotal, tamanhosDisponiveis } from './estoque';

describe('tamanhosDisponiveis', () => {
  it('ignora tamanhos zerados', () => {
    expect(tamanhosDisponiveis({ estoque: { P: 2, M: 0, G: 1 } })).toEqual(['P', 'G']);
  });

  it('devolve lista vazia quando tudo está zerado', () => {
    expect(tamanhosDisponiveis({ estoque: { '40': 0 } })).toEqual([]);
  });
});

describe('estoqueTotal e estaEsgotado', () => {
  it('soma todos os tamanhos', () => {
    expect(estoqueTotal({ estoque: { '38': 1, '40': 2, '42': 3 } })).toBe(6);
  });

  it('considera esgotado quando a soma é zero', () => {
    expect(estaEsgotado({ estoque: { P: 0, M: 0 } })).toBe(true);
    expect(estaEsgotado({ estoque: { P: 0, M: 1 } })).toBe(false);
  });
});
