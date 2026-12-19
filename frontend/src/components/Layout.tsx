import { useState } from 'react';
import { Link, Outlet, useLocation, useSearchParams } from 'react-router';
import { useAutenticacao } from '../hooks/useAutenticacao';
import { useCarrinho } from '../hooks/useCarrinho';
import { CATEGORIAS } from '../utils/categorias';
import { Avatar } from './Avatar';
import { GavetaPerfil } from './GavetaPerfil';
import { GavetaSacola } from './GavetaSacola';
import { IconeMenu } from './icones/IconeMenu';
import estilos from './Layout.module.css';
import { MenuMobile } from './MenuMobile';

const LINKS = [
  { valor: 'todas', rotulo: 'Tudo', para: '/loja' },
  ...CATEGORIAS.map((c) => ({
    valor: c.valor,
    rotulo: c.rotulo,
    para: `/loja?categoria=${c.valor}`,
  })),
];

/** Só o lojista vê: no computador ficam na navbar, no celular entram no menu lateral. */
const LINKS_LOJISTA = [
  { valor: 'painel', rotulo: 'Painel', para: '/lojista/painel' },
  { valor: 'pedidos', rotulo: 'Pedidos', para: '/lojista/pedidos' },
];

function classes(...partes: Array<string | false | undefined>): string {
  return partes.filter(Boolean).join(' ');
}

export function Layout() {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const { usuario, carregando } = useAutenticacao();
  const { quantidadeTotal, abrir } = useCarrinho();
  const [menuAberto, setMenuAberto] = useState(false);
  const [perfilAberto, setPerfilAberto] = useState(false);
  const telaCheia = pathname === '/' || pathname.startsWith('/produto/');
  const categoriaAtual = pathname === '/loja' ? (params.get('categoria') ?? 'todas') : null;
  const ehLojista = usuario?.papel === 'lojista';

  const linksMenu = ehLojista ? [...LINKS, ...LINKS_LOJISTA] : LINKS;
  const ativoNoMenu =
    categoriaAtual ?? LINKS_LOJISTA.find((link) => link.para === pathname)?.valor ?? null;

  return (
    <>
      <div className={estilos.aviso}>
        <span>Peças archive</span>
        <span className={estilos.soDesktop}>&nbsp;· Estoque limitado, sem reposição</span>
      </div>

      <header className={estilos.cabecalho}>
        <div className={estilos.grupo}>
          <button
            type="button"
            className={estilos.botaoIcone}
            onClick={() => setMenuAberto(true)}
            aria-label="Abrir menu"
          >
            <IconeMenu />
          </button>

          <nav className={`${estilos.grupo} ${estilos.soDesktop}`} aria-label="Categorias">
            {LINKS.map((link) => {
              const ativo = link.valor === categoriaAtual;
              return (
                <Link
                  key={link.valor}
                  to={link.para}
                  className={ativo ? `${estilos.link} ${estilos.ativo}` : estilos.link}
                  aria-current={ativo ? 'page' : undefined}
                >
                  {link.rotulo}
                </Link>
              );
            })}
          </nav>
        </div>

        <Link to="/" className={estilos.logo}>
          saigo
        </Link>

        {/* O espaço à direita é reservado para o botão de perfil, que fica fora do header. */}
        <div className={`${estilos.grupo} ${estilos.direita} ${estilos.reservaPerfil}`}>
          {ehLojista ? (
            LINKS_LOJISTA.map((link) => {
              const ativo = pathname === link.para;
              return (
                <Link
                  key={link.valor}
                  to={link.para}
                  className={classes(estilos.link, estilos.soDesktop, ativo && estilos.ativo)}
                  aria-current={ativo ? 'page' : undefined}
                >
                  {link.rotulo}
                </Link>
              );
            })
          ) : (
            <button type="button" className={estilos.link} onClick={abrir}>
              Sacola ({quantidadeTotal})
            </button>
          )}
        </div>
      </header>

      {/* Fora do header: ele usa mix-blend-mode e deixaria a foto com as cores invertidas. */}
      {!carregando && (
        <div className={estilos.perfilFixo}>
          {usuario ? (
            <button
              type="button"
              className={estilos.perfilBotao}
              onClick={() => setPerfilAberto(true)}
              aria-label="Abrir perfil"
            >
              <Avatar usuario={usuario} />
            </button>
          ) : (
            <Link to="/entrar" className={estilos.perfilBotao} aria-label="Entrar">
              <Avatar usuario={null} />
            </Link>
          )}
        </div>
      )}

      <main className={telaCheia ? estilos.conteudoHome : estilos.conteudo}>
        <Outlet />
      </main>

      <MenuMobile
        aberto={menuAberto}
        onFechar={() => setMenuAberto(false)}
        links={linksMenu}
        ativo={ativoNoMenu}
      />
      <GavetaSacola />
      {usuario && <GavetaPerfil aberta={perfilAberto} onFechar={() => setPerfilAberto(false)} />}
    </>
  );
}
