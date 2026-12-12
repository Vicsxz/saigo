import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { Botao } from '../components/Botao';
import { useCarrinho } from '../hooks/useCarrinho';
import { useProduto } from '../hooks/useProduto';
import type { Produto, Tamanho } from '../types';
import { quantidadeNoCarrinho } from '../utils/carrinho';
import { rotuloCategoria } from '../utils/categorias';
import { estaEsgotado } from '../utils/estoque';
import { formatarPreco } from '../utils/formatarPreco';
import { NaoEncontrada } from './NaoEncontrada';
import estilos from './Produto.module.css';

export function PaginaProduto() {
  const { id } = useParams();
  const { produto, carregando, erro } = useProduto(id);

  if (carregando) return <p className={estilos.aviso}>Carregando…</p>;
  if (erro) return <p className={estilos.erro}>{erro}</p>;
  if (!produto || produto.arquivado) return <NaoEncontrada />;

  return <DetalheProduto key={produto.id} produto={produto} />;
}

function DetalheProduto({ produto }: { produto: Produto }) {
  const { itens, adicionar } = useCarrinho();
  const [tamanho, setTamanho] = useState<Tamanho | null>(null);
  const [mensagem, setMensagem] = useState<string | null>(null);

  const esgotado = estaEsgotado(produto);
  const limite = tamanho ? produto.estoque[tamanho] : 0;
  const naSacola = tamanho ? quantidadeNoCarrinho(itens, produto.id, tamanho) : 0;
  const atingiuLimite = tamanho !== null && naSacola >= limite;

  let textoBotao = 'Adicionar à sacola';
  if (esgotado) textoBotao = 'Esgotado';
  else if (!tamanho) textoBotao = 'Selecione um tamanho';
  else if (atingiuLimite) textoBotao = 'Todas as unidades já estão na sacola';

  function escolherTamanho(novo: Tamanho) {
    setTamanho(novo);
    setMensagem(null);
  }

  function adicionarNaSacola() {
    if (!tamanho || atingiuLimite) return;
    adicionar({ produtoId: produto.id, tamanho, quantidade: 1 }, limite);
    setMensagem('Adicionado à sacola.');
  }

  return (
    <article className={estilos.produto}>
      <div className={estilos.galeria}>
        {produto.fotos.length > 0 ? (
          produto.fotos.map((foto, i) => (
            <img
              key={foto}
              src={foto}
              alt={`${produto.nome} — foto ${i + 1}`}
              className={estilos.foto}
            />
          ))
        ) : (
          <div className={estilos.semFoto}>Sem foto</div>
        )}
      </div>

      <div className={estilos.info}>
        <Link to={`/loja?categoria=${produto.categoria}`} className={estilos.categoria}>
          {rotuloCategoria(produto.categoria)}
        </Link>
        <h1 className={estilos.nome}>{produto.nome}</h1>
        <p className={estilos.preco}>{formatarPreco(produto.precoCentavos)}</p>
        <p className={estilos.descricao}>{produto.descricao}</p>

        <fieldset className={estilos.tamanhos}>
          <legend className={estilos.rotulo}>Tamanho</legend>
          <div className={estilos.opcoes}>
            {Object.keys(produto.estoque).map((t) => {
              const escolhido = t === tamanho;
              return (
                <button
                  key={t}
                  type="button"
                  className={
                    escolhido ? `${estilos.tamanho} ${estilos.escolhido}` : estilos.tamanho
                  }
                  disabled={produto.estoque[t] === 0}
                  aria-pressed={escolhido}
                  onClick={() => escolherTamanho(t)}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </fieldset>

        {tamanho && limite > 0 && limite <= 3 && (
          <p className={estilos.pouco}>
            {limite === 1 ? 'Última unidade' : `Últimas ${limite} unidades`}
          </p>
        )}

        <Botao largo onClick={adicionarNaSacola} disabled={esgotado || !tamanho || atingiuLimite}>
          {textoBotao}
        </Botao>

        {mensagem && (
          <p className={estilos.mensagem} role="status">
            {mensagem}
            <Link to="/carrinho">Ver sacola</Link>
          </p>
        )}
      </div>
    </article>
  );
}
