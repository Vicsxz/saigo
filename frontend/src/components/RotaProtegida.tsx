import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useAutenticacao } from '../hooks/useAutenticacao';
import type { Papel } from '../types';

interface Props {
  papel: Papel;
  children: ReactNode;
}

/** Só mostra a página para quem está logado com o papel certo. */
export function RotaProtegida({ papel, children }: Props) {
  const { usuario, carregando } = useAutenticacao();
  const { pathname } = useLocation();

  // Ainda não sabe se há sessão: não mostra nada para não "piscar" o login.
  if (carregando) return null;

  // Ninguém logado: vai para o login certo e guarda para onde queria ir.
  if (!usuario) {
    const login = papel === 'lojista' ? '/lojista/entrar' : '/entrar';
    return <Navigate to={login} replace state={{ de: pathname }} />;
  }

  // Logado com o papel errado (ex.: lojista abrindo a conta de cliente): vai para a sua área.
  if (usuario.papel !== papel) {
    return <Navigate to={usuario.papel === 'lojista' ? '/loja' : '/'} replace />;
  }

  return children;
}
