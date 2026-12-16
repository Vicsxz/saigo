import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { Botao } from '../components/Botao';
import { GavetaProduto } from '../components/GavetaProduto';
import { useAutenticacao } from '../hooks/useAutenticacao';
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
  const { usuario, carregando: carregandoUsuario } = useAutenticacao();
  const { produto, carregando, erro, recarregar } = useProduto(id);
  const ehLojista = usuario?.papel === 'lojista';

  if (carregando || carregandoUsuario) {
    return <p className={`${estilos.estado} ${estilos.aviso}`}>Carregando…</p>;
  }
  if (erro) return <p className={`${estilos.estado} ${estilos.erro}`}>{erro}</p>;

  // Peça arquivada: só o lojista ainda consegue abrir.
  if (!produto || (produto.arquivado && !ehLojista)) {
    return (
      <div className={estilos.estado}>
        <NaoEncontrada />
      </div>
    );
  }

  return (
    <DetalheProduto
      key={produto.id}
      produto={produto}
      ehLojista={ehLojista}
      recarregar={recarregar}
    />
  );
}

interface DetalheProps {
  produto: Produto;
  ehLojista: boolean;
  recarregar: () => void;
}

function DetalheProduto({ produto, ehLojista, recarregar }: DetalheProps) {
  const { itens, adicionar, abrir } = useCarrinho();
  const [escolhido, setEscolhido] = useState<Tamanho | null>(null);
  const [editando, setEditando] = useState(false);

  // Se o lojista tirar o tamanho escolhido, a escolha deixa de valer.
  const tamanho = escolhido !== null && escolhido in produto.estoque ? escolhido : null;

  const esgotado = estaEsgotado(produto);
  const limite = tamanho ? produto.estoque[tamanho] : 0;
  const naSacola = tamanho ? quantidadeNoCarrinho(itens, produto.id, tamanho) : 0;
  const atingiuLimite = tamanho !== null && naSacola >= limite;

  let textoBotao = 'Adicionar à sacola';
  if (esgotado) textoBotao = 'Esgotado';
  else if (!tamanho) textoBotao = 'Selecione um tamanho';
  else if (atingiuLimite) textoBotao = 'Todas as unidades já estão na sacola';

  function adicionarNaSacola() {
    if (!tamanho || atingiuLimite) return;
    adicionar({ produtoId: produto.id, tamanho, quantidade: 1 }, limite);
    abrir();
  }

  return (
    <>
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
          {ehLojista && (
            <div className={estilos.barraLojista}>
              {produto.arquivado ? (
                <span className={estilos.arquivado}>Arquivada · só você vê</span>
              ) : (
                <span />
              )}
              <button
                type="button"
                className={estilos.textoBotao}
                onClick={() => setEditando(true)}
              >
                Editar peça
              </button>
            </div>
          )}

          <Link to={`/loja?categoria=${produto.categoria}`} className={estilos.categoria}>
            {rotuloCategoria(produto.categoria)}
          </Link>
          <h1 className={estilos.nome}>{produto.nome}</h1>
          <p className={estilos.preco}>{formatarPreco(produto.precoCentavos)}</p>
          <p className={estilos.descricao}>{produto.descricao}</p>

          {ehLojista ? (
            <div className={estilos.tamanhos}>
              <p className={estilos.rotulo}>Estoque por tamanho</p>
              <ul className={estilos.estoqueLista}>
                {Object.entries(produto.estoque).map(([t, quantidade]) => (
                  <li key={t}>
                    <span>{t}</span>
                    <span>{quantidade}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <>
              <fieldset className={estilos.tamanhos}>
                <legend className={estilos.rotulo}>Tamanho</legend>
                <div className={estilos.opcoes}>
                  {Object.keys(produto.estoque).map((t) => {
                    const selecionado = t === tamanho;
                    return (
                      <button
                        key={t}
                        type="button"
                        className={
                          selecionado ? `${estilos.tamanho} ${estilos.escolhido}` : estilos.tamanho
                        }
                        disabled={produto.estoque[t] === 0}
                        aria-pressed={selecionado}
                        onClick={() => setEscolhido(t)}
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

              <Botao
                largo
                onClick={adicionarNaSacola}
                disabled={esgotado || !tamanho || atingiuLimite}
              >
                {textoBotao}
              </Botao>
            </>
          )}
        </div>
      </article>

      {ehLojista && (
        <GavetaProduto
          aberta={editando}
          produto={produto}
          onFechar={() => setEditando(false)}
          onSalvo={recarregar}
        />
      )}
    </>
  );
}
