import { beforeEach, describe, expect, it } from 'vitest';
import { resetarBanco } from '../mocks/banco';
import { gerarDadosDeExemplo } from './exemplo';
import { listarTodosPedidos } from './pedidos';

const LOJISTA = 'u-lojista';

beforeEach(() => {
  resetarBanco();
});

describe('gerarDadosDeExemplo', () => {
  it('cria os pedidos, todos do Cliente Exemplo', async () => {
    const criados = await gerarDadosDeExemplo(LOJISTA);
    const pedidos = await listarTodosPedidos(LOJISTA);
    expect(criados).toBe(90);
    expect(pedidos).toHaveLength(90);
    expect(pedidos.every((p) => p.cliente?.nome === 'Cliente Exemplo')).toBe(true);
  });

  it('não gera de novo quando já existem pedidos', async () => {
    await gerarDadosDeExemplo(LOJISTA);
    await expect(gerarDadosDeExemplo(LOJISTA)).rejects.toThrow('sem pedidos');
  });

  it('cliente não pode gerar', async () => {
    await expect(gerarDadosDeExemplo('u-cliente')).rejects.toThrow('Só o lojista');
  });
});
