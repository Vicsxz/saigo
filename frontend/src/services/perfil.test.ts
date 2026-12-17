import { beforeEach, describe, expect, it } from 'vitest';
import { resetarBanco } from '../mocks/banco';
import { atualizarPerfil } from './autenticacao';

const CLIENTE = 'u-cliente';
const FOTO = 'data:image/jpeg;base64,AAAA';

beforeEach(() => {
  resetarBanco();
});

describe('atualizarPerfil', () => {
  it('troca o nome, tirando espaços sobrando', async () => {
    const usuario = await atualizarPerfil(CLIENTE, { nome: '  Ana Souza ' });
    expect(usuario.nome).toBe('Ana Souza');
  });

  it('recusa nome curto e não altera nada', async () => {
    await expect(atualizarPerfil(CLIENTE, { nome: 'A' })).rejects.toThrow('Informe seu nome.');
    const usuario = await atualizarPerfil(CLIENTE, {});
    expect(usuario.nome).toBe('Cliente Teste');
  });

  it('guarda e remove a foto, sem mexer no resto', async () => {
    const comFoto = await atualizarPerfil(CLIENTE, { foto: FOTO });
    expect(comFoto.foto).toBe(FOTO);
    expect(comFoto.nome).toBe('Cliente Teste');

    const semFoto = await atualizarPerfil(CLIENTE, { foto: null });
    expect(semFoto.foto).toBeUndefined();
  });

  it('nunca devolve a senha', async () => {
    const usuario = await atualizarPerfil(CLIENTE, { nome: 'Outro Nome' });
    expect(usuario).not.toHaveProperty('senha');
  });

  it('falha para usuário que não existe', async () => {
    await expect(atualizarPerfil('nao-existe', { nome: 'Ana' })).rejects.toThrow(
      'Usuário não encontrado.',
    );
  });
});
