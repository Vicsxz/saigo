import { describe, expect, it } from 'vitest';
import { produtosIniciais } from '../mocks/produtos';
import type { Endereco } from '../types';
import {
  calcularTotal,
  enderecoVazio,
  normalizarEndereco,
  validarEndereco,
  verificarEstoque,
} from './checkout';

const enderecoOk: Endereco = {
  destinatario: 'Cliente Teste',
  cep: '01310-100',
  rua: 'Av. Paulista',
  numero: '1000',
  complemento: '',
  bairro: 'Bela Vista',
  cidade: 'São Paulo',
  uf: 'SP',
};

describe('calcularTotal', () => {
  it('soma preço vezes quantidade', () => {
    const total = calcularTotal([
      { precoUnitarioCentavos: 1000, quantidade: 2 },
      { precoUnitarioCentavos: 500, quantidade: 1 },
    ]);
    expect(total).toBe(2500);
  });

  it('é zero sem itens', () => {
    expect(calcularTotal([])).toBe(0);
  });
});

describe('validarEndereco', () => {
  it('aceita um endereço completo, com CEP com hífen', () => {
    expect(validarEndereco(enderecoOk)).toEqual({});
  });

  it('aponta todos os campos obrigatórios vazios, menos o complemento', () => {
    const erros = validarEndereco(enderecoVazio);
    expect(Object.keys(erros).sort()).toEqual(
      ['bairro', 'cep', 'cidade', 'destinatario', 'numero', 'rua', 'uf'].sort(),
    );
  });

  it('recusa CEP com menos de 8 dígitos', () => {
    expect(validarEndereco({ ...enderecoOk, cep: '0131010' }).cep).toBeTruthy();
  });

  it('recusa UF que não tem 2 letras', () => {
    expect(validarEndereco({ ...enderecoOk, uf: 'SPP' }).uf).toBeTruthy();
    expect(validarEndereco({ ...enderecoOk, uf: 'S1' }).uf).toBeTruthy();
  });
});

describe('normalizarEndereco', () => {
  it('limpa espaços, deixa o CEP só com dígitos e a Uf em maiúsculas', () => {
    const normalizado = normalizarEndereco({
      ...enderecoOk,
      destinatario: '  Ana Souza ',
      cep: '01310-100',
      uf: ' sp ',
    });
    expect(normalizado.destinatario).toBe('Ana Souza');
    expect(normalizado.cep).toBe('01310100');
    expect(normalizado.uf).toBe('SP');
  });
});

describe('verificarEstoque', () => {
  it('não acusa nada quando há estoque', () => {
    const problemas = verificarEstoque(
      [{ produtoId: 'p1', tamanho: 'M', quantidade: 2 }],
      produtosIniciais,
    );
    expect(problemas).toEqual([]);
  });

  it('acusa tamanho esgotado', () => {
    const problemas = verificarEstoque(
      [{ produtoId: 'p1', tamanho: 'G', quantidade: 1 }],
      produtosIniciais,
    );
    expect(problemas).toEqual([
      { produtoId: 'p1', tamanho: 'G', motivo: 'esgotado', disponivel: 0 },
    ]);
  });

  it('acusa quantidade maior que o estoque e diz quanto sobrou', () => {
    const problemas = verificarEstoque(
      [{ produtoId: 'p1', tamanho: 'P', quantidade: 3 }],
      produtosIniciais,
    );
    expect(problemas).toEqual([
      { produtoId: 'p1', tamanho: 'P', motivo: 'insuficiente', disponivel: 2 },
    ]);
  });

  it('soma linhas repetidas do mesmo produto e tamanho', () => {
    const problemas = verificarEstoque(
      [
        { produtoId: 'p1', tamanho: 'P', quantidade: 1 },
        { produtoId: 'p1', tamanho: 'P', quantidade: 2 },
      ],
      produtosIniciais,
    );
    expect(problemas).toHaveLength(1);
    expect(problemas[0]?.motivo).toBe('insuficiente');
  });

  it('trata produto arquivado ou inexistente como indisponível', () => {
    const problemas = verificarEstoque(
      [
        { produtoId: 'p6', tamanho: 'Único', quantidade: 1 },
        { produtoId: 'nao-existe', tamanho: 'M', quantidade: 1 },
      ],
      produtosIniciais,
    );
    expect(problemas.map((p) => p.motivo)).toEqual(['indisponivel', 'indisponivel']);
  });
});
