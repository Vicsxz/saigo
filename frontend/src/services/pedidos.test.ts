import { beforeEach, describe, expect, it } from 'vitest';
import { banco, resetarBanco } from '../mocks/banco';
import type { Endereco } from '../types';
import { ErroEstoque, buscarPedido, criarPedido, listarPedidosDoCliente } from './pedidos';
import { atualizarProduto, buscarProduto } from './produtos';

const CLIENTE = 'u-cliente';

const endereco: Endereco = {
  destinatario: 'Cliente Teste',
  cep: '01310-100',
  rua: 'Av. Paulista',
  numero: '1000',
  complemento: '',
  bairro: 'Bela Vista',
  cidade: 'São Paulo',
  uf: 'sp',
};

beforeEach(() => {
  resetarBanco();
});

describe('criarPedido', () => {
  it('cria o pedido pago, com total certo e endereço normalizado', async () => {
    const pedido = await criarPedido(
      CLIENTE,
      [
        { produtoId: 'p1', tamanho: 'M', quantidade: 2 },
        { produtoId: 'p5', tamanho: 'Único', quantidade: 1 },
      ],
      endereco,
    );
    expect(pedido.status).toBe('pago');
    expect(pedido.totalCentavos).toBe(34990 * 2 + 8990);
    expect(pedido.itens[0]?.nomeProduto).toBe('Jaqueta Bomber Desfiada');
    expect(pedido.endereco.cep).toBe('01310100');
    expect(pedido.endereco.uf).toBe('SP');
  });

  it('baixa o estoque dos tamanhos comprados', async () => {
    await criarPedido(CLIENTE, [{ produtoId: 'p1', tamanho: 'M', quantidade: 2 }], endereco);
    expect((await buscarProduto('p1'))?.estoque.M).toBe(2);
  });

  it('congela o preço: mudar o produto depois não mexe no pedido', async () => {
    const pedido = await criarPedido(
      CLIENTE,
      [{ produtoId: 'p1', tamanho: 'M', quantidade: 1 }],
      endereco,
    );
    await atualizarProduto('p1', { precoCentavos: 99999 });
    const salvo = await buscarPedido(pedido.id, CLIENTE);
    expect(salvo?.itens[0]?.precoUnitarioCentavos).toBe(34990);
    expect(salvo?.totalCentavos).toBe(34990);
  });

  it('recusa tamanho esgotado e não cria nada', async () => {
    const erro = await criarPedido(
      CLIENTE,
      [{ produtoId: 'p1', tamanho: 'G', quantidade: 1 }],
      endereco,
    ).catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(ErroEstoque);
    expect((erro as ErroEstoque).problemas).toEqual([
      { produtoId: 'p1', tamanho: 'G', motivo: 'esgotado', disponivel: 0 },
    ]);
    expect(banco.pedidos).toHaveLength(0);
  });

  it('recusa quantidade maior que o estoque', async () => {
    const erro = await criarPedido(
      CLIENTE,
      [{ produtoId: 'p1', tamanho: 'P', quantidade: 3 }],
      endereco,
    ).catch((e: unknown) => e);
    expect((erro as ErroEstoque).problemas[0]?.motivo).toBe('insuficiente');
    expect((erro as ErroEstoque).problemas[0]?.disponivel).toBe(2);
  });

  it('é tudo ou nada: um item ruim impede que o item bom baixe estoque', async () => {
    await expect(
      criarPedido(
        CLIENTE,
        [
          { produtoId: 'p1', tamanho: 'M', quantidade: 1 },
          { produtoId: 'p1', tamanho: 'G', quantidade: 1 },
        ],
        endereco,
      ),
    ).rejects.toBeInstanceOf(ErroEstoque);
    expect((await buscarProduto('p1'))?.estoque.M).toBe(4);
  });

  it('recusa produto arquivado', async () => {
    const erro = await criarPedido(
      CLIENTE,
      [{ produtoId: 'p6', tamanho: 'Único', quantidade: 1 }],
      endereco,
    ).catch((e: unknown) => e);
    expect((erro as ErroEstoque).problemas[0]?.motivo).toBe('indisponivel');
  });

  it('recusa sacola vazia', async () => {
    await expect(criarPedido(CLIENTE, [], endereco)).rejects.toThrow('A sacola está vazia.');
  });

  it('recusa endereço inválido', async () => {
    await expect(
      criarPedido(CLIENTE, [{ produtoId: 'p1', tamanho: 'M', quantidade: 1 }], {
        ...endereco,
        cep: '123',
      }),
    ).rejects.toThrow('Endereço inválido.');
  });

  it('não deixa o lojista fazer pedido', async () => {
    await expect(
      criarPedido('u-lojista', [{ produtoId: 'p1', tamanho: 'M', quantidade: 1 }], endereco),
    ).rejects.toThrow('Só clientes podem fazer pedidos.');
  });
});

describe('listarPedidosDoCliente e buscarPedido', () => {
  it('cada cliente só enxerga os próprios pedidos', async () => {
    const pedido = await criarPedido(
      CLIENTE,
      [{ produtoId: 'p5', tamanho: 'Único', quantidade: 1 }],
      endereco,
    );
    expect(await listarPedidosDoCliente(CLIENTE)).toHaveLength(1);
    expect(await listarPedidosDoCliente('outro-cliente')).toHaveLength(0);
    expect(await buscarPedido(pedido.id, 'outro-cliente')).toBeNull();
  });
});
