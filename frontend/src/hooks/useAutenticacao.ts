import { useContext } from 'react';
import { AutenticacaoContexto, type ValorAutenticacao } from '../contexts/autenticacaoContexto';

export function useAutenticacao(): ValorAutenticacao {
  const valor = useContext(AutenticacaoContexto);
  if (!valor) {
    throw new Error('useAutenticacao precisa estar dentro de <AutenticacaoProvider>');
  }
  return valor;
}
