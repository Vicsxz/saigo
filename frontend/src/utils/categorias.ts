import type { Categoria } from '../types';

export const CATEGORIAS: ReadonlyArray<{ valor: Categoria; rotulo: string }> = [
  { valor: 'roupas', rotulo: 'Roupas' },
  { valor: 'tenis', rotulo: 'Tênis' },
  { valor: 'acessorios', rotulo: 'Acessórios' },
];

/** Confere se um texto qualquer (ex.: vindo da URL) é uma categoria válida. */
export function ehCategoria(valor: string | null): valor is Categoria {
  return CATEGORIAS.some((c) => c.valor === valor);
}

export function rotuloCategoria(categoria: Categoria): string {
  return CATEGORIAS.find((c) => c.valor === categoria)?.rotulo ?? categoria;
}
