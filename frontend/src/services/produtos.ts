import { banco, simularRede } from '../mocks/banco';
import type { Categoria, EstoquePorTamanho, Produto } from '../types';

export interface FiltroProdutos {
  categoria?: Categoria;
  incluirArquivados?: boolean; // só o lojista usa
}

/** Lista produtos, dos mais novos para os mais antigos. */
export async function listarProdutos(filtro: FiltroProdutos = {}): Promise<Produto[]> {
  const resultado = banco.produtos
    .filter((p) => filtro.incluirArquivados || !p.arquivado)
    .filter((p) => !filtro.categoria || p.categoria === filtro.categoria)
    .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
  return simularRede(resultado);
}

export async function buscarProduto(id: string): Promise<Produto | null> {
  const produto = banco.produtos.find((p) => p.id === id) ?? null;
  return simularRede(produto);
}

/** O que o lojista preenche: o resto (id, data, arquivado) o sistema gera. */
export type DadosNovoProduto = Omit<Produto, 'id' | 'arquivado' | 'criadoEm'>;

export async function criarProduto(dados: DadosNovoProduto): Promise<Produto> {
  const produto: Produto = {
    ...structuredClone(dados),
    id: crypto.randomUUID(),
    arquivado: false,
    criadoEm: new Date().toISOString(),
  };
  banco.produtos.push(produto);
  return simularRede(produto);
}

/** Qualquer campo pode mudar, menos o id e a data de criação. */
export type AlteracoesProduto = Partial<Omit<Produto, 'id' | 'criadoEm'>>;

export async function atualizarProduto(
  id: string,
  alteracoes: AlteracoesProduto,
): Promise<Produto> {
  const indice = banco.produtos.findIndex((p) => p.id === id);
  if (indice === -1) {
    throw new Error(`Produto ${id} não encontrado`);
  }
  const atualizado: Produto = { ...banco.produtos[indice], ...structuredClone(alteracoes) };
  banco.produtos[indice] = atualizado;
  return simularRede(atualizado);
}

export async function arquivarProduto(id: string): Promise<Produto> {
  return atualizarProduto(id, { arquivado: true });
}

export async function definirEstoque(id: string, estoque: EstoquePorTamanho): Promise<Produto> {
  return atualizarProduto(id, { estoque });
}

/** Busca vários produtos de uma vez (usado pela sacola). Inclui arquivados: quem decide o que mostrar é a tela. */
export async function buscarProdutosPorIds(ids: string[]): Promise<Produto[]> {
  const resultado = banco.produtos.filter((p) => ids.includes(p.id));
  return simularRede(resultado);
}

export async function restaurarProduto(id: string): Promise<Produto> {
  return atualizarProduto(id, { arquivado: false });
}
