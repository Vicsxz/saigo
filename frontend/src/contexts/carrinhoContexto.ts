import { createContext } from 'react';
import type { ItemCarrinho, Tamanho } from '../types';

export interface ValorCarrinho {
  itens: ItemCarrinho[];
  quantidadeTotal: number;
  adicionar: (item: ItemCarrinho, limite: number) => void;
  alterarQuantidade: (
    produtoId: string,
    tamanho: Tamanho,
    quantidade: number,
    limite: number,
  ) => void;
  remover: (produtoId: string, tamanho: Tamanho) => void;
  esvaziar: () => void;
  aberta: boolean;
  abrir: () => void;
  fechar: () => void;
}

export const CarrinhoContexto = createContext<ValorCarrinho | null>(null);
