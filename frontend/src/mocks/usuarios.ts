import type { Usuario } from '../types';

/**
 * Usuário como fica guardado no pseudo banco, com a senha.
 * Só existe aqui: o resto do front nunca vê a senha. No back real, a senha vira um hash (bcrypt).
 */
export interface UsuarioMock extends Usuario {
  senha: string;
}

export const usuariosIniciais: UsuarioMock[] = [
  {
    id: 'u-lojista',
    nome: 'Saigo',
    email: 'loja@saigo.dev',
    senha: 'saigo123',
    papel: 'lojista',
    criadoEm: '2026-12-01T12:00:00.000Z',
  },
  {
    id: 'u-cliente',
    nome: 'Cliente Teste',
    email: 'cliente@saigo.dev',
    senha: 'cliente123',
    papel: 'cliente',
    criadoEm: '2026-12-01T12:00:00.000Z',
  },
];
