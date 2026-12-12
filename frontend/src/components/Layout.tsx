import { Link, Outlet, useLocation, useSearchParams } from 'react-router';
import { useCarrinho } from '../hooks/useCarrinho';
import { CATEGORIAS } from '../utils/categorias';
import { GavetaSacola } from './GavetaSacola';
import estilos from './Layout.module.css';

const LINKS = [
  { valor: 'todas', rotulo: 'Tudo', para: '/loja' },
  ...CATEGORIAS.map((c) => ({
    valor: c.valor,
    rotulo: c.rotulo,
    para: `/loja?categoria=${c.valor}`,
  })),
];

export function Layout() {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const { quantidadeTotal, abrir } = useCarrinho();
  const ehHome = pathname === '/';
  const categoriaAtual = pathname === '/loja' ? (params.get('categoria') ?? 'todas') : null;

  return (
    <>
      <div className={estilos.aviso}>Peças archive · Estoque limitado, sem reposição</div>

      <header className={estilos.cabecalho}>
        <nav className={`${estilos.grupo} ${estilos.esquerda}`} aria-label="Categorias">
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

        <Link to="/" className={estilos.logo}>
          saigo
        </Link>

        <div className={`${estilos.grupo} ${estilos.direita}`}>
          <Link to="/conta" className={estilos.link}>
            Conta
          </Link>
          <button type="button" className={`${estilos.link} ${estilos.botaoLink}`} onClick={abrir}>
            Sacola ({quantidadeTotal})
          </button>
        </div>
      </header>

      <main className={ehHome ? estilos.conteudoHome : estilos.conteudo}>
        <Outlet />
      </main>

      <GavetaSacola />
    </>
  );
}
