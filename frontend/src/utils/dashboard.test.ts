import { describe, expect, it } from 'vitest';
import { produtosIniciais } from '../mocks/produtos';
import type { ItemPedido, Pedido, StatusPedido } from '../types';
import { calcularTotal, enderecoVazio } from './checkout';
import {
  alertasDeEstoque,
  chaveDia,
  desempenhoProdutos,
  pedidosDoPeriodo,
  resumirVendas,
  vendasPorDia,
} from './dashboard';

// Datas montadas com o construtor local: o resultado não depende do fuso de quem roda o teste.
const agora = new Date(2026, 11, 19, 15, 0);
const hoje = new Date(2026, 11, 19, 10, 0);
const ontem = new Date(2026, 11, 18, 10, 0);
const haUmMes = new Date(2026, 10, 1, 10, 0);

function item(produtoId: string, nome: string, quantidade: number, preco: number): ItemPedido {
  return { produtoId, nomeProduto: nome, tamanho: 'M', quantidade, precoUnitarioCentavos: preco };
}

function pedido(data: Date, status: StatusPedido, itens: ItemPedido[]): Pedido {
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

describe('chaveDia', () => {
  it('formata como ano-mês-dia com zeros à esquerda', () => {
    expect(chaveDia(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});

describe('resumirVendas', () => {
  it('soma só os pedidos que não foram cancelados', () => {
    const resumo = resumirVendas([
      pedido(hoje, 'entregue', [item('p1', 'Jaqueta', 2, 10000)]),
      pedido(hoje, 'pago', [item('p2', 'Calça', 1, 5000)]),
      pedido(hoje, 'cancelado', [item('p3', 'Tênis', 1, 99999)]),
    ]);
    expect(resumo).toEqual({
      faturamentoCentavos: 25000,
      quantidadePedidos: 2,
      ticketMedioCentavos: 12500,
      unidadesVendidas: 3,
    });
  });

  it('sem pedidos, tudo é zero', () => {
    expect(resumirVendas([])).toEqual({
      faturamentoCentavos: 0,
      quantidadePedidos: 0,
      ticketMedioCentavos: 0,
      unidadesVendidas: 0,
    });
  });
});

describe('pedidosDoPeriodo', () => {
  it('7 dias inclui hoje e os 6 anteriores, e corta no começo do dia', () => {
    const dentro = pedido(new Date(2026, 11, 13, 0, 30), 'pago', []);
    const fora = pedido(new Date(2026, 11, 12, 23, 30), 'pago', []);
    const resultado = pedidosDoPeriodo(
      [dentro, fora, pedido(hoje, 'pago', []), pedido(haUmMes, 'pago', [])],
      7,
      agora,
    );
    expect(resultado).toHaveLength(2);
    expect(resultado).toContain(dentro);
    expect(resultado).not.toContain(fora);
  });
});

describe('vendasPorDia', () => {
  const pedidos = [
    pedido(hoje, 'pago', [item('p1', 'Jaqueta', 1, 10000)]),
    pedido(hoje, 'entregue', [item('p1', 'Jaqueta', 1, 5000)]),
    pedido(ontem, 'enviado', [item('p1', 'Jaqueta', 1, 2000)]),
    pedido(hoje, 'cancelado', [item('p1', 'Jaqueta', 1, 99999)]),
  ];

  it('devolve um dia para cada posição, do mais antigo até hoje', () => {
    const dias = vendasPorDia(pedidos, 7, agora);
    expect(dias).toHaveLength(7);
    expect(dias[0]?.dia).toBe('2026-12-13');
    expect(dias[6]?.dia).toBe('2026-12-19');
    expect(dias[6]?.rotulo).toBe('19/12');
  });

  it('soma por dia, ignora cancelado e mantém dias sem venda em zero', () => {
    const dias = vendasPorDia(pedidos, 7, agora);
    expect(dias[6]).toMatchObject({ totalCentavos: 15000, pedidos: 2 });
    expect(dias[5]).toMatchObject({ totalCentavos: 2000, pedidos: 1 });
    expect(dias[0]).toMatchObject({ totalCentavos: 0, pedidos: 0 });
  });
});

describe('desempenhoProdutos', () => {
  const pedidos = [
    pedido(hoje, 'pago', [item('p1', 'Jaqueta Bomber Desfiada', 3, 34990)]),
    pedido(hoje, 'entregue', [item('p3', 'Tênis Plataforma Cinza', 1, 41990)]),
    pedido(hoje, 'cancelado', [item('p2', 'Calça Cargo Gasta', 5, 22990)]),
  ];

  it('ordena do mais vendido ao menos vendido e mantém os parados no fim', () => {
    const lista = desempenhoProdutos(pedidos, produtosIniciais);
    expect(lista[0]).toMatchObject({ produtoId: 'p1', unidades: 3 });
    expect(lista[1]).toMatchObject({ produtoId: 'p3', unidades: 1 });
    const parados = lista.slice(2).map((d) => d.produtoId);
    expect(parados.sort()).toEqual(['p2', 'p4', 'p5']);
    expect(lista.slice(2).every((d) => d.unidades === 0)).toBe(true);
  });

  it('não lista arquivado sem venda, mas lista arquivado que vendeu', () => {
    expect(desempenhoProdutos([], produtosIniciais).some((d) => d.produtoId === 'p6')).toBe(false);

    const comVenda = desempenhoProdutos(
      [pedido(hoje, 'pago', [item('p6', 'Bolsa Transversal Couro Velho', 1, 15990)])],
      produtosIniciais,
    );
    expect(comVenda[0]).toMatchObject({ produtoId: 'p6', unidades: 1 });
  });
});

describe('alertasDeEstoque', () => {
  it('lista tamanhos esgotados e de última unidade, dos mais urgentes aos menos', () => {
    const resumo = alertasDeEstoque(produtosIniciais).map(
      (a) => `${a.produtoId}:${a.tamanho}:${a.quantidade}`,
    );
    expect(resumo).toEqual(['p1:G:0', 'p3:39:0', 'p3:42:0', 'p2:42:1', 'p3:38:1', 'p4:41:1']);
  });

  it('ignora produtos arquivados', () => {
    expect(alertasDeEstoque(produtosIniciais).some((a) => a.produtoId === 'p6')).toBe(false);
  });

  it('com limite 0, só os esgotados', () => {
    const resumo = alertasDeEstoque(produtosIniciais, 0).map((a) => `${a.produtoId}:${a.tamanho}`);
    expect(resumo).toEqual(['p1:G', 'p3:39', 'p3:42']);
  });
});
