import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router';
import { useCarrinho } from '../hooks/useCarrinho';
import { useProdutosDaSacola } from '../hooks/useProdutosDaSacola';
import { formatarPreco } from '../utils/formatarPreco';
import { montarLinhas, somarSubtotal } from '../utils/sacola';
import { BotaoLink } from './BotaoLink';
import { IconeFechar } from './icones/IconeFechar';
import estilos from './GavetaSacola.module.css';

export function GavetaSacola() {
  const { aberta, fechar } = useCarrinho();
  const ref = useRef<HTMLDialogElement>(null);

  // Sincroniza o estado do React com o <dialog> do navegador.
  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (aberta && !dialogo.open) dialogo.showModal();
    if (!aberta && dialogo.open) dialogo.close();
  }, [aberta]);

  // O painel ocupa o <dialog> inteiro: se o clique caiu no próprio <dialog>, foi no fundo escuro.
  function clicarFora(evento: MouseEvent<HTMLDialogElement>) {
    if (evento.target === evento.currentTarget) fechar();
  }

  return (
    <dialog
      ref={ref}
      className={estilos.gaveta}
      aria-label="Sacola"
      onClose={fechar}
      onClick={clicarFora}
    >
      {aberta && <ConteudoSacola />}
    </dialog>
  );
}

function ConteudoSacola() {
  const { itens, quantidadeTotal, alterarQuantidade, remover, fechar } = useCarrinho();
  const { produtos, carregando, erro } = useProdutosDaSacola(itens.map((i) => i.produtoId));
  const linhas = montarLinhas(itens, produtos);

  let corpo: ReactNode;

  if (itens.length === 0) {
    corpo = (
      <div className={estilos.vazia}>
        <p>Sua sacola está vazia.</p>
        <BotaoLink to="/loja" onClick={fechar}>
          Ver coleção
        </BotaoLink>
      </div>
    );
  } else if (carregando) {
    corpo = <p className={estilos.aviso}>Carregando…</p>;
  } else if (erro) {
    corpo = <p className={estilos.erro}>{erro}</p>;
  } else {
    corpo = (
      <>
        <ul className={estilos.lista}>
          {linhas.map(({ item, produto, limite, subtotalCentavos }) => (
            <li key={`${item.produtoId}-${item.tamanho}`} className={estilos.item}>
              <Link to={`/produto/${produto.id}`} onClick={fechar} className={estilos.miniatura}>
                {produto.fotos[0] && <img src={produto.fotos[0]} alt={produto.nome} />}
              </Link>

              <div className={estilos.detalhes}>
                <div className={estilos.linhaTopo}>
                  <Link to={`/produto/${produto.id}`} onClick={fechar} className={estilos.nome}>
                    {produto.nome}
                  </Link>
                  <span className={estilos.valor}>{formatarPreco(subtotalCentavos)}</span>
                </div>

                <p className={estilos.meta}>
                  Tamanho {item.tamanho} · {formatarPreco(produto.precoCentavos)}
                </p>

                {item.quantidade > limite && (
                  <p className={estilos.alerta}>
                    {limite === 0
                      ? 'Esgotado neste tamanho.'
                      : `Só ${limite} em estoque. Ajuste a quantidade.`}
                  </p>
                )}

                <div className={estilos.acoes}>
                  <div className={estilos.quantidade} role="group" aria-label="Quantidade">
                    <button
                      type="button"
                      aria-label="Diminuir"
                      onClick={() =>
                        alterarQuantidade(item.produtoId, item.tamanho, item.quantidade - 1, limite)
                      }
                    >
                      −
                    </button>
                    <span>{item.quantidade}</span>
                    <button
                      type="button"
                      aria-label="Aumentar"
                      disabled={item.quantidade >= limite}
                      onClick={() =>
                        alterarQuantidade(item.produtoId, item.tamanho, item.quantidade + 1, limite)
                      }
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    className={`${estilos.textoBotao} ${estilos.remover}`}
                    onClick={() => remover(item.produtoId, item.tamanho)}
                  >
                    Remover
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <footer className={estilos.rodape}>
          <div className={estilos.subtotal}>
            <span>Subtotal</span>
            <span>{formatarPreco(somarSubtotal(linhas))}</span>
          </div>
          <p className={estilos.nota}>Frete calculado na finalização.</p>
          <BotaoLink to="/checkout" largo onClick={fechar}>
            Finalizar compra
          </BotaoLink>
        </footer>
      </>
    );
  }

  return (
    <div className={estilos.painel}>
      <header className={estilos.topo}>
        <h2 className={estilos.titulo}>Sacola ({quantidadeTotal})</h2>
        <button
          type="button"
          className={estilos.fechar}
          onClick={fechar}
          aria-label="Fechar sacola"
        >
          <IconeFechar />
        </button>
      </header>
      {corpo}
    </div>
  );
}
