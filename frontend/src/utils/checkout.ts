import type { Endereco, ItemCarrinho, ItemPedido, Produto, Tamanho } from '../types';

export function calcularTotal(
  itens: Pick<ItemPedido, 'precoUnitarioCentavos' | 'quantidade'>[],
): number {
  return itens.reduce((soma, item) => soma + item.precoUnitarioCentavos * item.quantidade, 0);
}

// ---------- Endereço ----------

export const enderecoVazio: Endereco = {
  destinatario: '',
  cep: '',
  rua: '',
  numero: '',
  complemento: '',
  bairro: '',
  cidade: '',
  uf: '',
};

export type ErrosEndereco = Partial<Record<keyof Endereco, string>>;

export function somenteDigitos(texto: string): string {
  return texto.replace(/\D/g, '');
}

/** Devolve uma mensagem por campo com problema. Objeto vazio = endereço válido. */
export function validarEndereco(endereco: Endereco): ErrosEndereco {
  const erros: ErrosEndereco = {};
  if (endereco.destinatario.trim().length < 3) {
    erros.destinatario = 'Informe o nome de quem vai receber.';
  }
  if (somenteDigitos(endereco.cep).length !== 8) {
    erros.cep = 'O CEP deve ter 8 dígitos.';
  }
  if (!endereco.rua.trim()) erros.rua = 'Informe a rua.';
  if (!endereco.numero.trim()) erros.numero = 'Informe o número (ou "s/n").';
  if (!endereco.bairro.trim()) erros.bairro = 'Informe o bairro.';
  if (!endereco.cidade.trim()) erros.cidade = 'Informe a cidade.';
  if (!/^[A-Za-z]{2}$/.test(endereco.uf.trim())) {
    erros.uf = 'Use a sigla do estado, ex.: SP.';
  }
  return erros;
}

export function enderecoValido(endereco: Endereco): boolean {
  return Object.keys(validarEndereco(endereco)).length === 0;
}

/** Tira espaços sobrando, deixa o CEP só com dígitos e a UF em maiúsculas. */
export function normalizarEndereco(endereco: Endereco): Endereco {
  return {
    destinatario: endereco.destinatario.trim(),
    cep: somenteDigitos(endereco.cep),
    rua: endereco.rua.trim(),
    numero: endereco.numero.trim(),
    complemento: endereco.complemento.trim(),
    bairro: endereco.bairro.trim(),
    cidade: endereco.cidade.trim(),
    uf: endereco.uf.trim().toUpperCase(),
  };
}

// ---------- Estoque ----------

export interface ProblemaEstoque {
  produtoId: string;
  tamanho: Tamanho;
  /** indisponivel: produto não existe ou foi arquivado. */
  motivo: 'indisponivel' | 'esgotado' | 'insuficiente';
  /** Quantas unidades ainda existem desse tamanho. */
  disponivel: number;
}

/**
 * Confere se o estoque aguenta os itens. Linhas repetidas do mesmo produto e
 * tamanho são somadas antes de comparar. Lista vazia = tudo certo.
 */
export function verificarEstoque(itens: ItemCarrinho[], produtos: Produto[]): ProblemaEstoque[] {
  const pedidos = new Map<string, ItemCarrinho>();
  for (const item of itens) {
    const chave = `${item.produtoId}|${item.tamanho}`;
    const atual = pedidos.get(chave);
    if (atual) atual.quantidade += item.quantidade;
    else pedidos.set(chave, { ...item });
  }

  const problemas: ProblemaEstoque[] = [];
  for (const { produtoId, tamanho, quantidade } of pedidos.values()) {
    const produto = produtos.find((p) => p.id === produtoId);
    if (!produto || produto.arquivado) {
      problemas.push({ produtoId, tamanho, motivo: 'indisponivel', disponivel: 0 });
      continue;
    }
    const disponivel = produto.estoque[tamanho] ?? 0;
    if (disponivel <= 0) {
      problemas.push({ produtoId, tamanho, motivo: 'esgotado', disponivel: 0 });
    } else if (disponivel < quantidade) {
      problemas.push({ produtoId, tamanho, motivo: 'insuficiente', disponivel });
    }
  }
  return problemas;
}
