export type ErrosFormulario<Campo extends string> = Partial<Record<Campo, string>>;

export function temErros(erros: Record<string, string | undefined>): boolean {
  return Object.values(erros).some(Boolean);
}

/** Checagem simples de formato: algo@algo.algo, sem espaços. */
export function emailValido(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export interface DadosLogin {
  email: string;
  senha: string;
}

export function validarLogin(dados: DadosLogin): ErrosFormulario<keyof DadosLogin> {
  const erros: ErrosFormulario<keyof DadosLogin> = {};
  if (!emailValido(dados.email)) erros.email = 'Informe um e-mail válido.';
  if (!dados.senha) erros.senha = 'Informe sua senha.';
  return erros;
}

export interface DadosCadastro {
  nome: string;
  email: string;
  senha: string;
  confirmacao: string;
}

export function validarCadastro(dados: DadosCadastro): ErrosFormulario<keyof DadosCadastro> {
  const erros: ErrosFormulario<keyof DadosCadastro> = {};

  if (dados.nome.trim().length < 2) erros.nome = 'Informe seu nome.';
  if (!emailValido(dados.email)) erros.email = 'Informe um e-mail válido.';

  if (dados.senha.length < 8) {
    erros.senha = 'Use pelo menos 8 caracteres.';
  } else if (!/[A-Za-z]/.test(dados.senha) || !/\d/.test(dados.senha)) {
    erros.senha = 'Use letras e números.';
  }

  if (dados.confirmacao !== dados.senha) erros.confirmacao = 'As senhas não conferem.';

  return erros;
}
