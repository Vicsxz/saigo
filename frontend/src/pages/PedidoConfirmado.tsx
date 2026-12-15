import { useParams } from 'react-router';
import { BotaoLink } from '../components/BotaoLink';
import { useAutenticacao } from '../hooks/useAutenticacao';
import { usePedido } from '../hooks/usePedido';
import { formatarPreco } from '../utils/formatarPreco';
import { codigoPedido, formatarCep, rotuloStatus } from '../utils/textosPedido';
import estilos from './Checkout.module.css';

export function PedidoConfirmado() {
  const { id } = useParams();
  const { usuario } = useAutenticacao();
  const { pedido, carregando, erro } = usePedido(id, usuario?.id);

  if (carregando) {
    return <p className={estilos.aviso}>Carregando…</p>;
  }

  if (erro || !pedido) {
    return (
      <section>
        <h1 className={estilos.titulo}>Pedido não encontrado</h1>
        <div className={estilos.vazia}>
          <p>{erro ?? 'Não achamos este pedido na sua conta.'}</p>
          <BotaoLink to="/loja">Ver coleção</BotaoLink>
        </div>
      </section>
    );
  }

  const { endereco } = pedido;

  return (
    <section>
      <h1 className={estilos.titulo}>Pedido confirmado</h1>

      <div className={estilos.duasColunas}>
        <div className={estilos.principal}>
          <dl className={estilos.fatos}>
            <div>
              <dt>Pedido</dt>
              <dd>#{codigoPedido(pedido.id)}</dd>
            </div>
            <div>
              <dt>Data</dt>
              <dd>{new Date(pedido.criadoEm).toLocaleDateString('pt-BR')}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{rotuloStatus(pedido.status)}</dd>
            </div>
          </dl>

          <h2 className={estilos.subtitulo}>Entrega</h2>
          <address className={estilos.endereco_texto}>
            {endereco.destinatario}
            <br />
            {endereco.rua}, {endereco.numero}
            {endereco.complemento && ` — ${endereco.complemento}`}
            <br />
            {endereco.bairro} · {endereco.cidade}/{endereco.uf}
            <br />
            CEP {formatarCep(endereco.cep)}
          </address>

          <div className={estilos.acoes}>
            <BotaoLink to="/loja">Continuar comprando</BotaoLink>
            <BotaoLink to="/conta">Minha conta</BotaoLink>
          </div>
        </div>

        <aside className={estilos.resumo} aria-label="Itens do pedido">
          <h2 className={estilos.subtitulo}>Itens</h2>
          <ul className={estilos.lista}>
            {pedido.itens.map((item) => (
              <li key={`${item.produtoId}-${item.tamanho}`} className={estilos.itemSimples}>
                <div className={estilos.detalhes}>
                  <span className={estilos.nome}>{item.nomeProduto}</span>
                  <span className={estilos.meta}>
                    Tamanho {item.tamanho} · Qtd {item.quantidade}
                  </span>
                </div>
                <span className={estilos.valor}>
                  {formatarPreco(item.precoUnitarioCentavos * item.quantidade)}
                </span>
              </li>
            ))}
          </ul>

          <dl className={estilos.totais}>
            <div>
              <dt>Frete</dt>
              <dd>Grátis</dd>
            </div>
            <div className={estilos.total}>
              <dt>Total</dt>
              <dd>{formatarPreco(pedido.totalCentavos)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  );
}
