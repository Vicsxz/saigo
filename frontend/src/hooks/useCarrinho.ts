import { useContext } from 'react';
import { CarrinhoContexto, type ValorCarrinho } from '../contexts/carrinhoContexto';

export function useCarrinho(): ValorCarrinho {
  const valor = useContext(CarrinhoContexto);
  if (!valor) {
    throw new Error('useCarrinho precisa estar dentro de <CarrinhoProvider>');
  }
  return valor;
}
