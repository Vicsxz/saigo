import { Link } from 'react-router';
import type { Produto } from '../types';
import { estaEsgotado } from '../utils/estoque';
import { formatarPreco } from '../utils/formatarPreco';
import estilos from './CardProduto.module.css';

interface Props {
  produto: Produto;
}

export function CardProduto({ produto }: Props) {
  const foto = produto.fotos[0];

  return (
    <Link to={`/produto/${produto.id}`} className={estilos.card}>
      <div className={estilos.moldura}>
        {foto ? (
          <img src={foto} alt={produto.nome} className={estilos.foto} loading="lazy" />
        ) : (
          <div className={estilos.semFoto}>Sem foto</div>
        )}
        {produto.arquivado ? (
          <span className={estilos.selo}>Arquivado</span>
        ) : (
          estaEsgotado(produto) && <span className={estilos.selo}>Esgotado</span>
        )}
      </div>
      <h3 className={estilos.nome}>{produto.nome}</h3>
      <p className={estilos.preco}>{formatarPreco(produto.precoCentavos)}</p>
    </Link>
  );
}
