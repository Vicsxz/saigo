import { describe, expect, it } from 'vitest';
import type { Produto } from '../types';
import { montarLinhas, somarSubtotal } from './sacola';

const base: Produto = {
  id: 'p1',
  nome: 'Jaqueta',
  descricao: '',
  precoCentavos: 10000,
  categoria: 'roupas',
  fotos: [],
  estoque: { M: 2 },
  arquivado: false,
  criadoEm: '2026-12-01T12:00:00.000Z',
};

describe('montarLinhas', () => {
  it('junta item e produto e calcula o subtotal da linha', () => {
    const [linha] = montarLinhas([{ produtoId: 'p1', tamanho: 'M', quantidade: 2 }], [base]);
    expect(linha.subtotalCentavos).toBe(20000);
    expect(linha.limite).toBe(2);
  });

  it('ignora produtos arquivados ou que não existem mais', () => {
    const arquivado = { ...base, id: 'p2', arquivado: true };
    const linhas = montarLinhas(
      [
        { produtoId: 'p2', tamanho: 'M', quantidade: 1 },
        { produtoId: 'sumiu', tamanho: 'M', quantidade: 1 },
      ],
      [arquivado],
    );
    expect(linhas).toEqual([]);
  });

  it('usa limite zero quando o tamanho não existe mais no estoque', () => {
    const [linha] = montarLinhas([{ produtoId: 'p1', tamanho: 'GG', quantidade: 1 }], [base]);
    expect(linha.limite).toBe(0);
  });
});

describe('somarSubtotal', () => {
  it('soma todas as linhas', () => {
    const linhas = montarLinhas(
      [
        { produtoId: 'p1', tamanho: 'M', quantidade: 1 },
        { produtoId: 'p3', tamanho: '40', quantidade: 2 },
      ],
      [base, { ...base, id: 'p3', precoCentavos: 5000, estoque: { '40': 3 } }],
    );
    expect(somarSubtotal(linhas)).toBe(20000);
  });
});
