import { describe, expect, it } from 'vitest';
import { emailValido, temErros, validarCadastro, validarLogin } from './validacao';

const cadastroOk = {
  nome: 'Ana',
  email: 'ana@exemplo.com',
  senha: 'archive01',
  confirmacao: 'archive01',
};

describe('emailValido', () => {
  it('aceita e-mail comum, mesmo com espaços nas pontas', () => {
    expect(emailValido(' ana@exemplo.com ')).toBe(true);
  });

  it('recusa formatos inválidos', () => {
    expect(emailValido('ana')).toBe(false);
    expect(emailValido('ana@exemplo')).toBe(false);
    expect(emailValido('ana @exemplo.com')).toBe(false);
  });
});

describe('validarLogin', () => {
  it('exige e-mail válido e senha', () => {
    expect(validarLogin({ email: 'x', senha: '' })).toEqual({
      email: 'Informe um e-mail válido.',
      senha: 'Informe sua senha.',
    });
  });
});

describe('validarCadastro', () => {
  it('aceita dados corretos', () => {
    expect(temErros(validarCadastro(cadastroOk))).toBe(false);
  });

  it('exige senha com 8 caracteres, letras e números', () => {
    expect(validarCadastro({ ...cadastroOk, senha: 'abc1', confirmacao: 'abc1' }).senha).toBe(
      'Use pelo menos 8 caracteres.',
    );
    expect(
      validarCadastro({ ...cadastroOk, senha: 'somenteletras', confirmacao: 'somenteletras' })
        .senha,
    ).toBe('Use letras e números.');
  });

  it('confere a confirmação de senha', () => {
    expect(validarCadastro({ ...cadastroOk, confirmacao: 'outra123' }).confirmacao).toBe(
      'As senhas não conferem.',
    );
  });
});
