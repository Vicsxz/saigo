import { useEffect, useRef, type MouseEvent } from 'react';
import { Link } from 'react-router';
import { IconeFechar } from './icones/IconeFechar';
import estilos from './MenuMobile.module.css';

interface LinkMenu {
  valor: string;
  rotulo: string;
  para: string;
}

interface Props {
  aberto: boolean;
  onFechar: () => void;
  links: LinkMenu[];
  ativo: string | null;
}

export function MenuMobile({ aberto, onFechar, links, ativo }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (aberto && !dialogo.open) dialogo.showModal();
    if (!aberto && dialogo.open) dialogo.close();
  }, [aberto]);

  function clicarFora(evento: MouseEvent<HTMLDialogElement>) {
    if (evento.target === evento.currentTarget) onFechar();
  }

  return (
    <dialog
      ref={ref}
      className={estilos.menu}
      aria-label="Menu"
      onClose={onFechar}
      onClick={clicarFora}
    >
      <div className={estilos.painel}>
        <div className={estilos.topo}>
          <span className={estilos.logo}>saigo</span>
          <button
            type="button"
            className={estilos.fechar}
            onClick={onFechar}
            aria-label="Fechar menu"
          >
            <IconeFechar />
          </button>
        </div>

        <nav aria-label="Categorias">
          <ul className={estilos.lista}>
            {links.map((link) => {
              const eAtivo = link.valor === ativo;
              return (
                <li key={link.valor}>
                  <Link
                    to={link.para}
                    onClick={onFechar}
                    className={eAtivo ? `${estilos.link} ${estilos.ativo}` : estilos.link}
                    aria-current={eAtivo ? 'page' : undefined}
                  >
                    {link.rotulo}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={estilos.rodape}>
          <Link to="/conta" onClick={onFechar} className={estilos.secundario}>
            Conta
          </Link>
          <span className={estilos.assinatura}>Peças archive</span>
        </div>
      </div>
    </dialog>
  );
}
