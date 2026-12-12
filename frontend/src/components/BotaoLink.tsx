import type { ReactNode } from 'react';
import { Link } from 'react-router';
import estilos from './Botao.module.css';

interface Props {
  to: string;
  variante?: 'escuro' | 'claro';
  largo?: boolean;
  onClick?: () => void;
  children: ReactNode;
}

/** Link com cara de botão. "claro" é para usar sobre fotos. */
export function BotaoLink({ to, variante = 'escuro', largo = false, onClick, children }: Props) {
  const classes = [estilos.botao, estilos[variante], largo && estilos.largo]
    .filter(Boolean)
    .join(' ');

  return (
    <Link to={to} className={classes} onClick={onClick}>
      {children}
    </Link>
  );
}
