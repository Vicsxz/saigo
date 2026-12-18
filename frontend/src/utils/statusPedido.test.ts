import { describe, expect, it } from 'vitest';
import {
  contarPorStatus,
  filtrarPorStatus,
  podeMudarStatus,
  proximosStatus,
  rotuloAcao,
} from './statusPedido';

describe('proximosStatus e podeMudarStatus', () => {
  it('pago pode ir para enviado ou cancelado', () => {
    expect(proximosStatus('pago')).toEqual(['enviado', 'cancelado']);
  });

  it('enviado pode ir para entregue ou cancelado', () => {
    expect(proximosStatus('enviado')).toEqual(['entregue', 'cancelado']);
  });

  it('entregue e cancelado são finais', () => {
    expect(proximosStatus('entregue')).toEqual([]);
    expect(proximosStatus('cancelado')).toEqual([]);
  });

  it('não deixa pular etapa nem voltar', () => {
    expect(podeMudarStatus('pago', 'entregue')).toBe(false);
    expect(podeMudarStatus('enviado', 'pago')).toBe(false);
    expect(podeMudarStatus('cancelado', 'pago')).toBe(false);
    expect(podeMudarStatus('pago', 'enviado')).toBe(true);
  });
});

describe('rotuloAcao', () => {
  it('descreve o que o botão faz', () => {
    expect(rotuloAcao('enviado')).toBe('Marcar como enviado');
    expect(rotuloAcao('cancelado')).toBe('Cancelar pedido');
  });
});

describe('filtrarPorStatus e contarPorStatus', () => {
  const pedidos = [
    { status: 'pago' as const },
    { status: 'pago' as const },
    { status: 'enviado' as const },
    { status: 'cancelado' as const },
  ];

  it('"todos" devolve tudo e um status devolve só os dele', () => {
    expect(filtrarPorStatus(pedidos, 'todos')).toHaveLength(4);
    expect(filtrarPorStatus(pedidos, 'pago')).toHaveLength(2);
    expect(filtrarPorStatus(pedidos, 'entregue')).toHaveLength(0);
  });

  it('conta cada status e o total', () => {
    expect(contarPorStatus(pedidos)).toEqual({
      todos: 4,
      pago: 2,
      enviado: 1,
      entregue: 0,
      cancelado: 1,
    });
  });
});
