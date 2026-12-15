import { describe, expect, it } from 'vitest';
import { codigoPedido, descreverProblema, formatarCep, rotuloStatus } from './textosPedido';

describe('formatarCep', () => {
  it('coloca o hífen depois do quinto dígito', () => {
    expect(formatarCep('01310100')).toBe('01310-100');
  });

  it('não coloca hífen enquanto a pessoa ainda digita os cinco primeiros', () => {
    expect(formatarCep('0131')).toBe('0131');
    expect(formatarCep('01310')).toBe('01310');
  });

  it('ignora letras e passa de 8 dígitos', () => {
    expect(formatarCep('01a310-1009999')).toBe('01310-100');
  });
});

describe('descreverProblema', () => {
  it('explica cada motivo', () => {
    const base = { produtoId: 'p1', tamanho: 'M' };
    expect(descreverProblema({ ...base, motivo: 'esgotado', disponivel: 0 }, 'Jaqueta')).toBe(
      'Jaqueta (tamanho M) esgotou.',
    );
    expect(descreverProblema({ ...base, motivo: 'insuficiente', disponivel: 2 }, 'Jaqueta')).toBe(
      'Jaqueta (tamanho M): só 2 em estoque.',
    );
    expect(descreverProblema({ ...base, motivo: 'indisponivel', disponivel: 0 }, 'Jaqueta')).toBe(
      'Jaqueta (tamanho M) não está mais à venda.',
    );
  });
});

describe('rotuloStatus e codigoPedido', () => {
  it('traduz o status', () => {
    expect(rotuloStatus('pago')).toBe('Pago');
    expect(rotuloStatus('cancelado')).toBe('Cancelado');
  });

  it('usa os 8 primeiros caracteres do id, em maiúsculas', () => {
    expect(codigoPedido('3f2a9c1e-aaaa-bbbb-cccc-123456789012')).toBe('3F2A9C1E');
  });
});
