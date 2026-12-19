import { describe, expect, it } from 'vitest';
import type { ItemPedido, Pedido, StatusPedido } from '../types';
import { calcularTotal, enderecoVazio } from './checkout';
import {
  formatarVariacao,
  pedidosDoPeriodoAnterior,
  resumoPorStatus,
  variacaoPercentual,
} from './dashboard';

const agora = new Date(2026, 11, 19, 15, 0);

function pedido(data: Date, status: StatusPedido, preco = 10000): Pedido {
  const itens: ItemPedido[] = [
    {
      produtoId: 'p1',
      nomeProduto: 'Jaqueta',
      tamanho: 'M',
      quantidade: 1,
      precoUnitarioCentavos: preco,
    },
  ];
  return {
    id: crypto.randomUUID(),
    clienteId: 'c',
    itens,
    totalCentavos: calcularTotal(itens),
    endereco: enderecoVazio,
    status,
    criadoEm: data.toISOString(),
  };
}

describe('pedidosDoPeriodoAnterior', () => {
  it('pega só os 7 dias imediatamente antes dos últimos 7', () => {
    const atual = pedido(new Date(2026, 11, 13, 9), 'pago');
    const anteriorInicio = pedido(new Date(2026, 11, 6, 0, 30), 'pago');
    const anteriorFim = pedido(new Date(2026, 11, 12, 23, 30), 'pago');
    const antigo = pedido(new Date(2026, 11, 5, 23, 30), 'pago');

    const resultado = pedidosDoPeriodoAnterior(
      [atual, anteriorInicio, anteriorFim, antigo],
      7,
      agora,
    );
    expect(resultado).toHaveLength(2);
    expect(resultado).toContain(anteriorInicio);
    expect(resultado).toContain(anteriorFim);
  });
});

describe('variacaoPercentual', () => {
  it('calcula a mudança em relação ao período anterior', () => {
    expect(variacaoPercentual(150, 100)).toBe(50);
    expect(variacaoPercentual(50, 100)).toBe(-50);
    expect(variacaoPercentual(100, 100)).toBe(0);
  });

  it('sem base de comparação, devolve null', () => {
    expect(variacaoPercentual(100, 0)).toBeNull();
    expect(variacaoPercentual(0, 0)).toBeNull();
  });
});

describe('formatarVariacao', () => {
  it('usa vírgula, uma casa e sinal', () => {
    expect(formatarVariacao(1.54)).toBe('+1,5%');
    expect(formatarVariacao(-3.26)).toBe('-3,3%');
    expect(formatarVariacao(0)).toBe('0,0%');
  });
});

describe('resumoPorStatus', () => {
  it('sempre devolve os quatro status, na mesma ordem, com contagem e total', () => {
    const hoje = new Date(2026, 11, 19, 10);
    const linhas = resumoPorStatus([
      pedido(hoje, 'pago', 1000),
      pedido(hoje, 'pago', 2000),
      pedido(hoje, 'cancelado', 5000),
    ]);
    expect(linhas.map((l) => l.status)).toEqual(['pago', 'enviado', 'entregue', 'cancelado']);
    expect(linhas[0]).toEqual({ status: 'pago', quantidade: 2, totalCentavos: 3000 });
    expect(linhas[1]).toEqual({ status: 'enviado', quantidade: 0, totalCentavos: 0 });
    expect(linhas[3]).toEqual({ status: 'cancelado', quantidade: 1, totalCentavos: 5000 });
  });
});
