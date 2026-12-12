import { produtosIniciais } from './produtos';

/** As "tabelas" do pseudo banco. Vivem na memória: recarregar a página volta ao início. */
export const banco = {
  produtos: structuredClone(produtosIniciais),
};

/** Volta o banco ao estado inicial. Usado antes de cada teste. */
export function resetarBanco(): void {
  banco.produtos = structuredClone(produtosIniciais);
}

const ATRASO_MS = import.meta.env.MODE === 'test' ? 0 : 400;

/** Imita a resposta de uma API: demora um pouco e devolve uma cópia. */
export function simularRede<T>(valor: T): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(structuredClone(valor)), ATRASO_MS);
  });
}
