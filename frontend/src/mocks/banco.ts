import type { Pedido } from '../types';
import { produtosIniciais } from './produtos';
import { usuariosIniciais, type UsuarioMock } from './usuarios';

const CHAVE_USUARIOS = 'saigo:mock-usuarios';
const CHAVE_PEDIDOS = 'saigo:mock-pedidos';

/** Usuários sobrevivem a recarregar a página, para a conta criada não sumir no F5. */
function lerUsuariosSalvos(): UsuarioMock[] {
  try {
    const texto = localStorage.getItem(CHAVE_USUARIOS);
    if (texto) return JSON.parse(texto) as UsuarioMock[];
  } catch {
    // Sem localStorage (ex.: testes): usa os usuários iniciais.
  }
  return structuredClone(usuariosIniciais);
}

/** Pedidos também sobrevivem ao F5, para o histórico da "Minha conta" não sumir. */
function lerPedidosSalvos(): Pedido[] {
  try {
    const texto = localStorage.getItem(CHAVE_PEDIDOS);
    if (texto) return JSON.parse(texto) as Pedido[];
  } catch {
    // Sem localStorage: começa sem pedidos.
  }
  return [];
}

/** As "tabelas" do pseudo banco. Produtos vivem só na memória: recarregar volta ao início. */
export const banco = {
  produtos: structuredClone(produtosIniciais),
  usuarios: lerUsuariosSalvos(),
  pedidos: lerPedidosSalvos(),
};

export function salvarUsuarios(): void {
  try {
    localStorage.setItem(CHAVE_USUARIOS, JSON.stringify(banco.usuarios));
  } catch {
    // Sem localStorage: os usuários ficam só na memória.
  }
}

export function salvarPedidos(): void {
  try {
    localStorage.setItem(CHAVE_PEDIDOS, JSON.stringify(banco.pedidos));
  } catch {
    // Sem localStorage: os pedidos ficam só na memória.
  }
}

/** Volta o banco ao estado inicial. Usado antes de cada teste. */
export function resetarBanco(): void {
  banco.produtos = structuredClone(produtosIniciais);
  banco.usuarios = structuredClone(usuariosIniciais);
  banco.pedidos = [];
}

const ATRASO_MS = import.meta.env.MODE === 'test' ? 0 : 400;

/** Imita a resposta de uma API: demora um pouco e devolve uma cópia. */
export function simularRede<T>(valor: T): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(structuredClone(valor)), ATRASO_MS);
  });
}
