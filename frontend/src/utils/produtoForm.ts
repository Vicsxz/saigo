import type { Categoria, EstoquePorTamanho, Produto } from '../types';

export interface LinhaEstoque {
  tamanho: string;
  quantidade: string; // texto, porque vem de um <input>
}

/** O formulário trabalha só com texto; a conversão para os tipos reais fica aqui. */
export interface FormProduto {
  nome: string;
  descricao: string;
  preco: string;
  categoria: Categoria;
  fotos: string[];
  estoque: LinhaEstoque[];
}

export type DadosProduto = Omit<Produto, 'id' | 'arquivado' | 'criadoEm'>;

export type ErrosProduto = Partial<Record<'nome' | 'preco' | 'fotos' | 'estoque', string>>;

export function formVazio(): FormProduto {
  return {
    nome: '',
    descricao: '',
    preco: '',
    categoria: 'roupas',
    fotos: [''],
    estoque: [{ tamanho: '', quantidade: '1' }],
  };
}

/** Aceita "349,90", "349.90", "1.299,90" e "R$ 89,90". Devolve null se não for um preço. */
export function reaisParaCentavos(texto: string): number | null {
  const limpo = texto.replace(/R\$|\s/g, '');
  const numero = limpo.includes(',') ? limpo.replace(/\./g, '').replace(',', '.') : limpo;
  if (!/^\d+(\.\d{1,2})?$/.test(numero)) return null;
  return Math.round(Number(numero) * 100);
}

/** 34990 vira "349,90" (sem "R$", para caber no campo de edição). */
export function centavosParaReais(centavos: number): string {
  return (centavos / 100).toFixed(2).replace('.', ',');
}

export function formDoProduto(produto: Produto): FormProduto {
  return {
    nome: produto.nome,
    descricao: produto.descricao,
    preco: centavosParaReais(produto.precoCentavos),
    categoria: produto.categoria,
    fotos: produto.fotos.length > 0 ? [...produto.fotos] : [''],
    estoque: Object.entries(produto.estoque).map(([tamanho, quantidade]) => ({
      tamanho,
      quantidade: String(quantidade),
    })),
  };
}

function quantidadeValida(texto: string): boolean {
  return /^\d+$/.test(texto.trim());
}

/** Uma mensagem por campo com problema. Objeto vazio = formulário válido. */
export function validarProduto(form: FormProduto): ErrosProduto {
  const erros: ErrosProduto = {};

  if (form.nome.trim().length < 2) erros.nome = 'Informe o nome da peça.';

  const preco = reaisParaCentavos(form.preco);
  if (preco === null || preco <= 0) erros.preco = 'Informe um preço válido, ex.: 349,90.';

  const fotos = form.fotos.map((f) => f.trim()).filter(Boolean);
  if (fotos.some((f) => !/^(https?:\/\/|\/)/i.test(f))) {
    erros.fotos = 'Use um link (http:// ou https://) ou um caminho começando com /.';
  }

  if (form.estoque.length === 0) {
    erros.estoque = 'Adicione pelo menos um tamanho.';
  } else if (form.estoque.some((l) => !l.tamanho.trim())) {
    erros.estoque = 'Preencha o nome de todos os tamanhos.';
  } else if (form.estoque.some((l) => !quantidadeValida(l.quantidade))) {
    erros.estoque = 'A quantidade deve ser um número inteiro, 0 ou mais.';
  } else {
    const nomes = form.estoque.map((l) => l.tamanho.trim().toLowerCase());
    if (new Set(nomes).size !== nomes.length) erros.estoque = 'Há tamanhos repetidos.';
  }

  return erros;
}

/** Converte o formulário (já validado) nos dados que o serviço espera. */
export function produtoDeForm(form: FormProduto): DadosProduto {
  const estoque: EstoquePorTamanho = {};
  for (const linha of form.estoque) {
    estoque[linha.tamanho.trim()] = Number(linha.quantidade.trim());
  }

  return {
    nome: form.nome.trim(),
    descricao: form.descricao.trim(),
    precoCentavos: reaisParaCentavos(form.preco) ?? 0,
    categoria: form.categoria,
    fotos: form.fotos.map((f) => f.trim()).filter(Boolean),
    estoque,
  };
}
