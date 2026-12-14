import { beforeEach, describe, expect, it } from 'vitest';
import { resetarBanco } from '../mocks/banco';
import { cadastrar, entrar } from './autenticacao';

beforeEach(() => {
  resetarBanco();
});

describe('entrar', () => {
  it('devolve o usuário sem a senha', async () => {
    const usuario = await entrar('cliente@saigo.dev', 'cliente123', 'cliente');
    expect(usuario.papel).toBe('cliente');
    expect(usuario).not.toHaveProperty('senha');
  });

  it('ignora maiúsculas e espaços no e-mail', async () => {
    await expect(entrar('  CLIENTE@saigo.dev ', 'cliente123', 'cliente')).resolves.toBeTruthy();
  });

  it('recusa senha errada com mensagem genérica', async () => {
    await expect(entrar('cliente@saigo.dev', 'errada', 'cliente')).rejects.toThrow(
      'E-mail ou senha incorretos.',
    );
  });

  it('não deixa o lojista entrar pela tela de cliente, nem o contrário', async () => {
    await expect(entrar('loja@saigo.dev', 'saigo123', 'cliente')).rejects.toThrow();
    await expect(entrar('cliente@saigo.dev', 'cliente123', 'lojista')).rejects.toThrow();
  });
});

describe('cadastrar', () => {
  it('sempre cria um cliente', async () => {
    const usuario = await cadastrar({ nome: 'Ana', email: 'ana@exemplo.com', senha: 'archive01' });
    expect(usuario.papel).toBe('cliente');
  });

  it('recusa e-mail que já tem conta', async () => {
    await expect(
      cadastrar({ nome: 'Outra', email: 'Cliente@Saigo.dev', senha: 'archive01' }),
    ).rejects.toThrow('Já existe uma conta com este e-mail.');
  });
});
