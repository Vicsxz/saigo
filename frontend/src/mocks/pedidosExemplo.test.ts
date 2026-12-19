import { describe, expect, it } from 'vitest';
import { gerarPedidosExemplo } from './pedidosExemplo';
import { produtosIniciais } from './produtos';

const agora = new Date(2026, 11, 19, 12, 0);

describe('gerarPedidosExemplo', () => {
  const pedidos = gerarPedidosExemplo(produtosIniciais, 'u-exemplo', agora);

  it('gera a quantidade pedida, todos do cliente de exemplo', () => {
    expect(pedidos).toHaveLength(90);
    expect(pedidos.every((p) => p.clienteId === 'u-exemplo')).toBe(true);
  });

  it('com a mesma semente, gera o mesmo resultado', () => {
    const outra = gerarPedidosExemplo(produtosIniciais, 'u-exemplo', agora);
    const resumir = (lista: typeof pedidos) =>
      lista.map((p) => [p.criadoEm, p.status, p.totalCentavos]);
    expect(resumir(outra)).toEqual(resumir(pedidos));
  });

  it('as datas ficam nos últimos 60 dias e nunca no futuro', () => {
    for (const pedido of pedidos) {
      const data = new Date(pedido.criadoEm);
      expect(data.getTime()).toBeLessThanOrEqual(agora.getTime());
      expect(data.getTime()).toBeGreaterThanOrEqual(new Date(2026, 9, 21).getTime());
    }
  });

  it('nunca usa produto arquivado, e o total bate com os itens', () => {
    for (const pedido of pedidos) {
      expect(pedido.itens.some((i) => i.produtoId === 'p6')).toBe(false);
      const soma = pedido.itens.reduce((s, i) => s + i.precoUnitarioCentavos * i.quantidade, 0);
      expect(pedido.totalCentavos).toBe(soma);
    }
  });

  it('pedidos de hoje e de ontem ainda não foram enviados', () => {
    const recentes = pedidos.filter((p) => new Date(p.criadoEm) >= new Date(2026, 11, 18));
    expect(recentes.every((p) => p.status === 'pago' || p.status === 'cancelado')).toBe(true);
  });

  it('sem produtos à venda, não gera nada', () => {
    expect(gerarPedidosExemplo([], 'u-exemplo', agora)).toEqual([]);
  });
});
