import { beforeEach, describe, expect, it } from 'vitest';
import { resetarBanco } from '../mocks/banco';
import type { Endereco } from '../types';
import { atualizarStatusPedido, criarPedido, listarTodosPedidos } from './pedidos';
import { buscarProduto } from './produtos';

const CLIENTE = 'u-cliente';
const LOJISTA = 'u-lojista';

const endereco: Endereco = {
  destinatario: 'Cliente Teste',
  cep: '01310-100',
  rua: 'Av. Paulista',
  numero: '1000',
  complemento: '',
  bairro: 'Bela Vista',
  cidade: 'São Paulo',
  uf: 'SP',
};

/** Jaqueta p1, tamanho M: começa com 4 em estoque. */
function novoPedido(quantidade = 2) {
  return criarPedido(CLIENTE, [{ produtoId: 'p1', tamanho: 'M', quantidade }], endereco);
}

async function estoqueM(): Promise<number | undefined> {
  return (await buscarProduto('p1'))?.estoque.M;
}

beforeEach(() => {
  resetarBanco();
});

describe('listarTodosPedidos', () => {
  it('traz os pedidos de todos, com o nome de quem comprou', async () => {
    await novoPedido(1);
    await novoPedido(1);
    const pedidos = await listarTodosPedidos(LOJISTA);
    expect(pedidos).toHaveLength(2);
    expect(pedidos[0]?.cliente).toEqual({ nome: 'Cliente Teste', email: 'cliente@saigo.dev' });
  });

  it('não deixa um cliente listar', async () => {
    await expect(listarTodosPedidos(CLIENTE)).rejects.toThrow('Só o lojista');
  });
});

describe('atualizarStatusPedido', () => {
  it('avança de pago para enviado e para entregue', async () => {
    const pedido = await novoPedido();
    expect((await atualizarStatusPedido(LOJISTA, pedido.id, 'enviado')).status).toBe('enviado');
    expect((await atualizarStatusPedido(LOJISTA, pedido.id, 'entregue')).status).toBe('entregue');
  });

  it('recusa pular etapa', async () => {
    const pedido = await novoPedido();
    await expect(atualizarStatusPedido(LOJISTA, pedido.id, 'entregue')).rejects.toThrow(
      'não é permitida',
    );
  });

  it('entregue é final', async () => {
    const pedido = await novoPedido();
    await atualizarStatusPedido(LOJISTA, pedido.id, 'enviado');
    await atualizarStatusPedido(LOJISTA, pedido.id, 'entregue');
    await expect(atualizarStatusPedido(LOJISTA, pedido.id, 'cancelado')).rejects.toThrow(
      'não é permitida',
    );
  });

  it('cancelar devolve as peças ao estoque', async () => {
    const pedido = await novoPedido(2);
    expect(await estoqueM()).toBe(2);
    await atualizarStatusPedido(LOJISTA, pedido.id, 'cancelado');
    expect(await estoqueM()).toBe(4);
  });

  it('cancelar um pedido já enviado também devolve ao estoque', async () => {
    const pedido = await novoPedido(3);
    await atualizarStatusPedido(LOJISTA, pedido.id, 'enviado');
    await atualizarStatusPedido(LOJISTA, pedido.id, 'cancelado');
    expect(await estoqueM()).toBe(4);
  });

  it('cancelado é final: não devolve estoque duas vezes', async () => {
    const pedido = await novoPedido(2);
    await atualizarStatusPedido(LOJISTA, pedido.id, 'cancelado');
    await expect(atualizarStatusPedido(LOJISTA, pedido.id, 'cancelado')).rejects.toThrow();
    expect(await estoqueM()).toBe(4);
  });

  it('cliente não altera status', async () => {
    const pedido = await novoPedido();
    await expect(atualizarStatusPedido(CLIENTE, pedido.id, 'enviado')).rejects.toThrow(
      'Só o lojista',
    );
  });

  it('pedido que não existe dá erro', async () => {
    await expect(atualizarStatusPedido(LOJISTA, 'nao-existe', 'enviado')).rejects.toThrow(
      'Pedido não encontrado.',
    );
  });
});
