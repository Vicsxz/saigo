import { banco, salvarUsuarios, simularRede } from '../mocks/banco';
import type { UsuarioMock } from '../mocks/usuarios';
import type { Endereco, Papel, Usuario } from '../types';

/** Imita o cookie de sessão que o back vai usar: guarda só o id de quem está logado. */
const CHAVE_SESSAO = 'saigo:sessao';

function guardarSessao(id: string | null): void {
  try {
    if (id) localStorage.setItem(CHAVE_SESSAO, id);
    else localStorage.removeItem(CHAVE_SESSAO);
  } catch {
    // Sem localStorage: a sessão dura só até recarregar a página.
  }
}

function lerSessao(): string | null {
  try {
    return localStorage.getItem(CHAVE_SESSAO);
  } catch {
    return null;
  }
}

/** Monta o usuário campo a campo, para a senha nunca sair do pseudo banco. */
function semSenha(u: UsuarioMock): Usuario {
  return {
    id: u.id,
    nome: u.nome,
    email: u.email,
    papel: u.papel,
    criadoEm: u.criadoEm,
    endereco: u.endereco,
    foto: u.foto,
  };
}

function normalizarEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function entrar(email: string, senha: string, papel: Papel): Promise<Usuario> {
  await simularRede(null);
  const usuario = banco.usuarios.find((u) => u.email === normalizarEmail(email));

  // Mesma mensagem para e-mail inexistente, senha errada ou papel errado:
  // assim ninguém descobre quais e-mails têm conta.
  if (!usuario || usuario.senha !== senha || usuario.papel !== papel) {
    throw new Error('E-mail ou senha incorretos.');
  }

  guardarSessao(usuario.id);
  return semSenha(usuario);
}

export interface DadosNovoUsuario {
  nome: string;
  email: string;
  senha: string;
}

/** Cadastro público: sempre cria um cliente. Lojista já vem pré-registrado. */
export async function cadastrar(dados: DadosNovoUsuario): Promise<Usuario> {
  await simularRede(null);
  const email = normalizarEmail(dados.email);

  if (banco.usuarios.some((u) => u.email === email)) {
    throw new Error('Já existe uma conta com este e-mail.');
  }

  const novo: UsuarioMock = {
    id: crypto.randomUUID(),
    nome: dados.nome.trim(),
    email,
    senha: dados.senha,
    papel: 'cliente',
    criadoEm: new Date().toISOString(),
  };
  banco.usuarios.push(novo);
  salvarUsuarios();
  guardarSessao(novo.id);
  return semSenha(novo);
}

/** Quem está logado agora (o back vai responder isso lendo o cookie). */
export async function buscarUsuarioAtual(): Promise<Usuario | null> {
  const id = lerSessao();
  const usuario = banco.usuarios.find((u) => u.id === id);
  return simularRede(usuario ? semSenha(usuario) : null);
}

export async function sair(): Promise<void> {
  guardarSessao(null);
  await simularRede(null);
}

/** Guarda o endereço na conta (opção "salvar endereço" do checkout). */
export async function salvarEndereco(usuarioId: string, endereco: Endereco): Promise<Usuario> {
  await simularRede(null);
  const usuario = banco.usuarios.find((u) => u.id === usuarioId);
  if (!usuario) {
    throw new Error('Usuário não encontrado.');
  }
  usuario.endereco = structuredClone(endereco);
  salvarUsuarios();
  return semSenha(usuario);
}

/** `foto` é uma data URL já reduzida; null tira a foto. Campos ausentes não mudam. */
export interface AlteracoesPerfil {
  nome?: string;
  foto?: string | null;
}

export async function atualizarPerfil(
  usuarioId: string,
  alteracoes: AlteracoesPerfil,
): Promise<Usuario> {
  await simularRede(null);
  const usuario = banco.usuarios.find((u) => u.id === usuarioId);
  if (!usuario) {
    throw new Error('Usuário não encontrado.');
  }

  if (alteracoes.nome !== undefined) {
    const nome = alteracoes.nome.trim();
    if (nome.length < 2) throw new Error('Informe seu nome.');
    usuario.nome = nome;
  }

  if (alteracoes.foto === null) delete usuario.foto;
  else if (alteracoes.foto !== undefined) usuario.foto = alteracoes.foto;

  salvarUsuarios();
  return semSenha(usuario);
}
