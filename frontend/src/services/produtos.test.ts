import { beforeEach, describe, expect, it } from 'vitest';
import { resetarBanco } from '../mocks/banco';
import {
  arquivarProduto,
  buscarProduto,
  criarProduto,
  listarProdutos,
  restaurarProduto,
} from './produtos';

beforeEach(() => {
  resetarBanco();
});

describe('listarProdutos', () => {
  it('esconde arquivados por padrão', async () => {
    const produtos = await listarProdutos();
    expect(produtos.some((p) => p.arquivado)).toBe(false);
  });

  it('mostra arquivados quando pedido', async () => {
    const produtos = await listarProdutos({ incluirArquivados: true });
    expect(produtos.some((p) => p.arquivado)).toBe(true);
  });

  it('filtra por categoria', async () => {
    const tenis = await listarProdutos({ categoria: 'tenis' });
    expect(tenis.length).toBeGreaterThan(0);
    expect(tenis.every((p) => p.categoria === 'tenis')).toBe(true);
  });

  it('ordena do mais novo para o mais antigo', async () => {
    const produtos = await listarProdutos();
    const datas = produtos.map((p) => p.criadoEm);
    expect(datas).toEqual([...datas].sort().reverse());
  });
});

describe('criarProduto', () => {
  it('gera id, data e começa não arquivado', async () => {
    const produto = await criarProduto({
      nome: 'Boné Teste',
      descricao: 'Teste',
      precoCentavos: 5000,
      categoria: 'acessorios',
      fotos: [],
      estoque: { Único: 1 },
    });
    expect(produto.id).toBeTruthy();
    expect(produto.arquivado).toBe(false);
    expect(await buscarProduto(produto.id)).toEqual(produto);
  });
});

describe('arquivarProduto', () => {
  it('tira da loja sem apagar do banco', async () => {
    await arquivarProduto('p1');
    const visiveis = await listarProdutos();
    expect(visiveis.some((p) => p.id === 'p1')).toBe(false);
    expect((await buscarProduto('p1'))?.arquivado).toBe(true);
  });
});

describe('isolamento', () => {
  it('alterar o objeto recebido não altera o banco', async () => {
    const produto = await buscarProduto('p1');
    expect(produto).not.toBeNull();
    produto!.precoCentavos = 1;
    expect((await buscarProduto('p1'))?.precoCentavos).toBe(34990);
  });
});

describe('restaurarProduto', () => {
  it('traz de volta um produto arquivado', async () => {
    await restaurarProduto('p6');
    const visiveis = await listarProdutos();
    expect(visiveis.some((p) => p.id === 'p6')).toBe(true);
  });
});
