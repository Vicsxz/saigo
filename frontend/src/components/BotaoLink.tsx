import type { ReactNode } from 'react';
import { Link } from 'react-router';
import estilos from './Botao.module.css';

interface Props {
  to: string;
  variante?: 'escuro' | 'claro';
  children: ReactNode;
}

/** Link com cara de botão. "claro" é para usar sobre fotos. */
export function BotaoLink({ to, variante = 'escuro', children }: Props) {
  return (
    <Link to={to} className={`${estilos.botao} ${estilos[variante]}`}>
      {children}
    </Link>
  );
}
