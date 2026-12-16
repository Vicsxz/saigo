import { describe, expect, it } from 'vitest';
import { produtosIniciais } from '../mocks/produtos';
import {
  centavosParaReais,
  formDoProduto,
  formVazio,
  produtoDeForm,
  reaisParaCentavos,
  validarProduto,
  type FormProduto,
} from './produtoForm';

const formOk: FormProduto = {
  nome: 'Boné Teste',
  descricao: 'Boné de teste',
  preco: '89,90',
  categoria: 'acessorios',
  fotos: ['https://exemplo.com/a.jpg'],
  estoque: [{ tamanho: 'Único', quantidade: '3' }],
};

describe('reaisParaCentavos', () => {
  it('entende vírgula, ponto, milhar e "R$"', () => {
    expect(reaisParaCentavos('349,90')).toBe(34990);
    expect(reaisParaCentavos('349.90')).toBe(34990);
    expect(reaisParaCentavos('1.299,90')).toBe(129990);
    expect(reaisParaCentavos('R$ 89,90')).toBe(8990);
    expect(reaisParaCentavos('100')).toBe(10000);
    expect(reaisParaCentavos('0,5')).toBe(50);
  });

  it('recusa o que não é preço', () => {
    expect(reaisParaCentavos('')).toBeNull();
    expect(reaisParaCentavos('abc')).toBeNull();
    expect(reaisParaCentavos('12,345')).toBeNull();
    expect(reaisParaCentavos('-5')).toBeNull();
  });
});

describe('centavosParaReais', () => {
  it('mostra duas casas com vírgula', () => {
    expect(centavosParaReais(34990)).toBe('349,90');
    expect(centavosParaReais(8990)).toBe('89,90');
    expect(centavosParaReais(5)).toBe('0,05');
  });
});

describe('validarProduto', () => {
  it('aceita um formulário completo', () => {
    expect(validarProduto(formOk)).toEqual({});
  });

  it('o formulário vazio acusa nome, preço e tamanho, mas não a foto em branco', () => {
    expect(Object.keys(validarProduto(formVazio())).sort()).toEqual(['estoque', 'nome', 'preco']);
  });

  it('recusa preço zero', () => {
    expect(validarProduto({ ...formOk, preco: '0' }).preco).toBeTruthy();
  });

  it('aceita link ou caminho em /, recusa o resto', () => {
    expect(validarProduto({ ...formOk, fotos: ['/fotos/a.jpg'] }).fotos).toBeUndefined();
    expect(validarProduto({ ...formOk, fotos: ['foto.jpg'] }).fotos).toBeTruthy();
  });

  it('confere a quantidade de cada tamanho', () => {
    const comQuantidade = (quantidade: string): FormProduto => ({
      ...formOk,
      estoque: [{ tamanho: 'M', quantidade }],
    });
    expect(validarProduto(comQuantidade('0')).estoque).toBeUndefined();
    expect(validarProduto(comQuantidade('-1')).estoque).toBeTruthy();
    expect(validarProduto(comQuantidade('1.5')).estoque).toBeTruthy();
    expect(validarProduto(comQuantidade('')).estoque).toBeTruthy();
  });

  it('recusa tamanho repetido, ignorando maiúsculas e espaços', () => {
    const erros = validarProduto({
      ...formOk,
      estoque: [
        { tamanho: 'P', quantidade: '1' },
        { tamanho: ' p ', quantidade: '2' },
      ],
    });
    expect(erros.estoque).toBe('Há tamanhos repetidos.');
  });

  it('exige pelo menos um tamanho', () => {
    expect(validarProduto({ ...formOk, estoque: [] }).estoque).toBeTruthy();
  });
});

describe('produtoDeForm', () => {
  it('limpa espaços, descarta foto em branco e converte preço e quantidades', () => {
    const dados = produtoDeForm({
      ...formOk,
      nome: '  Boné Teste ',
      fotos: [' https://exemplo.com/a.jpg ', '  '],
      estoque: [
        { tamanho: ' M ', quantidade: '2' },
        { tamanho: 'G', quantidade: '0' },
      ],
    });
    expect(dados.nome).toBe('Boné Teste');
    expect(dados.precoCentavos).toBe(8990);
    expect(dados.fotos).toEqual(['https://exemplo.com/a.jpg']);
    expect(dados.estoque).toEqual({ M: 2, G: 0 });
  });

  it('ida e volta: abrir um produto no formulário e salvar não muda nada', () => {
    const p1 = produtosIniciais.find((p) => p.id === 'p1');
    if (!p1) throw new Error('produto p1 sumiu dos dados iniciais');
    expect(produtoDeForm(formDoProduto(p1))).toEqual({
      nome: p1.nome,
      descricao: p1.descricao,
      precoCentavos: p1.precoCentavos,
      categoria: p1.categoria,
      fotos: p1.fotos,
      estoque: p1.estoque,
    });
  });
});
