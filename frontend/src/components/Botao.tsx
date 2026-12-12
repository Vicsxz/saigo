import type { ButtonHTMLAttributes } from 'react';
import estilos from './Botao.module.css';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: 'escuro' | 'claro';
  largo?: boolean;
}

export function Botao({
  variante = 'escuro',
  largo = false,
  className,
  type = 'button',
  ...resto
}: Props) {
  const classes = [estilos.botao, estilos[variante], largo && estilos.largo, className]
    .filter(Boolean)
    .join(' ');

  return <button type={type} className={classes} {...resto} />;
}
