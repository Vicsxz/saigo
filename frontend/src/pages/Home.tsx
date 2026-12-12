import { Link } from 'react-router';
import { BotaoLink } from '../components/BotaoLink';
import { CardProduto } from '../components/CardProduto';
import { useProdutos } from '../hooks/useProdutos';
import { CATEGORIAS } from '../utils/categorias';
import estilos from './Home.module.css';

export function Home() {
  const { produtos, carregando } = useProdutos();
  const novidades = produtos.slice(0, 4);

  return (
    <>
      <section className={estilos.hero}>
        <div className={estilos.heroTexto}>
          <p className={estilos.sobretitulo}>Coleção 01 — Archive</p>
          <h1 className={estilos.heroTitulo}>
            Peças que <em>já viveram.</em>
          </h1>
          <BotaoLink to="/loja" variante="claro">
            Ver coleção
          </BotaoLink>
        </div>
      </section>

      <section className={estilos.secao} aria-label="Categorias">
        <ul className={estilos.categorias}>
          {CATEGORIAS.map((c) => (
            <li key={c.valor}>
              <Link
                to={`/loja?categoria=${c.valor}`}
                className={estilos.categoria}
                style={{ backgroundImage: `url(/categoria-${c.valor}.jpg)` }}
              >
                <span className={estilos.categoriaNome}>{c.rotulo}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className={estilos.secao}>
        <header className={estilos.secaoTopo}>
          <h2 className={estilos.secaoTitulo}>Novidades</h2>
          <Link to="/loja" className={estilos.verTudo}>
            Ver tudo
          </Link>
        </header>

        {carregando ? (
          <p className={estilos.aviso}>Carregando…</p>
        ) : (
          <ul className={estilos.grade}>
            {novidades.map((produto) => (
              <li key={produto.id}>
                <CardProduto produto={produto} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
