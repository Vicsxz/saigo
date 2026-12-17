import type { Usuario } from '../types';
import { iniciais } from '../utils/perfil';
import estilos from './Avatar.module.css';
import { IconePerfil } from './icones/IconePerfil';

interface Props {
  /** null = visitante: mostra o ícone de pessoa. */
  usuario: Pick<Usuario, 'nome' | 'foto'> | null;
  tamanho?: number;
}

/** Círculo com a foto da pessoa; sem foto, as iniciais; sem login, um ícone. */
export function Avatar({ usuario, tamanho = 36 }: Props) {
  let conteudo;
  if (usuario?.foto) {
    conteudo = <img src={usuario.foto} alt="" className={estilos.imagem} />;
  } else if (usuario) {
    conteudo = <span aria-hidden="true">{iniciais(usuario.nome)}</span>;
  } else {
    conteudo = <IconePerfil />;
  }

  return (
    <span
      className={estilos.avatar}
      style={{ width: tamanho, height: tamanho, fontSize: tamanho * 0.38 }}
    >
      {conteudo}
    </span>
  );
}
