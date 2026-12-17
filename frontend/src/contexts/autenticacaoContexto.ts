import { createContext } from 'react';
import type { AlteracoesPerfil, DadosNovoUsuario } from '../services/autenticacao';
import type { Endereco, Papel, Usuario } from '../types';

export interface ValorAutenticacao {
  usuario: Usuario | null;
  carregando: boolean; // true enquanto descobre se já existe uma sessão
  entrar: (email: string, senha: string, papel: Papel) => Promise<Usuario>;
  cadastrar: (dados: DadosNovoUsuario) => Promise<Usuario>;
  salvarEndereco: (endereco: Endereco) => Promise<Usuario>;
  atualizarPerfil: (alteracoes: AlteracoesPerfil) => Promise<Usuario>;
  sair: () => Promise<void>;
}

export const AutenticacaoContexto = createContext<ValorAutenticacao | null>(null);
