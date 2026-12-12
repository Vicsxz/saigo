import { useSearchParams } from 'react-router';
import { CardProduto } from '../components/CardProduto';
import { useProdutos } from '../hooks/useProdutos';
import { ehCategoria, rotuloCategoria } from '../utils/categorias';
import estilos from './Catalogo.module.css';

export function Catalogo() {
  const [params] = useSearchParams();
  const valor = params.get('categoria');
  const categoria = ehCategoria(valor) ? valor : undefined;
  const { produtos, carregando, erro } = useProdutos(categoria);

  const titulo = categoria ? rotuloCategoria(categoria) : 'Tudo';
  const pronto = !carregando && !erro;

  return (
    <section>
      <header className={estilos.topo}>
        <h1 className={estilos.titulo}>{titulo}</h1>
        {pronto && (
          <span className={estilos.contagem}>
            {produtos.length} {produtos.length === 1 ? 'peça' : 'peças'}
          </span>
        )}
      </header>

      {carregando && <p className={estilos.aviso}>Carregando…</p>}
      {erro && <p className={estilos.erro}>{erro}</p>}
      {pronto && produtos.length === 0 && (
        <p className={estilos.aviso}>Nenhuma peça nesta categoria.</p>
      )}

      {pronto && produtos.length > 0 && (
        <ul className={estilos.grade}>
          {produtos.map((produto) => (
            <li key={produto.id}>
              <CardProduto produto={produto} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
