import { useState } from 'react';
import { Botao } from '../components/Botao';
import { useAutenticacao } from '../hooks/useAutenticacao';
import { usePedidosLojista } from '../hooks/usePedidosLojista';
import { atualizarStatusPedido, type PedidoDoLojista } from '../services/pedidos';
import type { StatusPedido } from '../types';
import { formatarPreco } from '../utils/formatarPreco';
import {
  contarPorStatus,
  filtrarPorStatus,
  proximosStatus,
  rotuloAcao,
  type FiltroStatus,
} from '../utils/statusPedido';
import { codigoPedido, formatarCep, rotuloStatus } from '../utils/textosPedido';
import estilos from './PedidosLojista.module.css';

const FILTROS: ReadonlyArray<{ valor: FiltroStatus; rotulo: string }> = [
  { valor: 'todos', rotulo: 'Todos' },
  { valor: 'pago', rotulo: 'Pagos' },
  { valor: 'enviado', rotulo: 'Enviados' },
  { valor: 'entregue', rotulo: 'Entregues' },
  { valor: 'cancelado', rotulo: 'Cancelados' },
];

export function PedidosLojista() {
  const { usuario } = useAutenticacao();
  const { pedidos, carregando, erro, recarregar } = usePedidosLojista(usuario?.id);
  const [filtro, setFiltro] = useState<FiltroStatus>('todos');

  // A RotaProtegida garante que existe um lojista; o "if" é só para o TypeScript.
  if (!usuario) return null;

  const pronto = !carregando && !erro;
  const contagem = contarPorStatus(pedidos);
  const visiveis = filtrarPorStatus(pedidos, filtro);

  return (
    <section>
      <header className={estilos.topo}>
        <h1 className={estilos.titulo}>Pedidos</h1>
        {pronto && (
          <span className={estilos.contagem}>
            {contagem.todos} {contagem.todos === 1 ? 'pedido' : 'pedidos'}
          </span>
        )}
      </header>

      {pronto && contagem.todos > 0 && (
        <div className={estilos.filtros} role="group" aria-label="Filtrar por status">
          {FILTROS.map(({ valor, rotulo }) => (
            <button
              key={valor}
              type="button"
              className={
                valor === filtro ? `${estilos.filtro} ${estilos.filtroAtivo}` : estilos.filtro
              }
              aria-pressed={valor === filtro}
              onClick={() => setFiltro(valor)}
            >
              {rotulo} ({contagem[valor]})
            </button>
          ))}
        </div>
      )}

      {carregando && <p className={estilos.aviso}>Carregando…</p>}
      {erro && <p className={estilos.erro}>{erro}</p>}
      {pronto && contagem.todos === 0 && <p className={estilos.aviso}>Nenhum pedido ainda.</p>}
      {pronto && contagem.todos > 0 && visiveis.length === 0 && (
        <p className={estilos.aviso}>Nenhum pedido com este status.</p>
      )}

      {visiveis.length > 0 && (
        <ul className={estilos.lista}>
          {visiveis.map((pedido) => (
            <li key={pedido.id}>
              <CartaoPedido pedido={pedido} lojistaId={usuario.id} aoMudar={recarregar} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

interface CartaoProps {
  pedido: PedidoDoLojista;
  lojistaId: string;
  aoMudar: () => void;
}

function CartaoPedido({ pedido, lojistaId, aoMudar }: CartaoProps) {
  const [confirmando, setConfirmando] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const { endereco, cliente } = pedido;
  const destinos = proximosStatus(pedido.status);
  const avancos = destinos.filter((d) => d !== 'cancelado');
  const podeCancelar = destinos.includes('cancelado');

  async function mudar(destino: StatusPedido) {
    setErro(null);
    setOcupado(true);
    try {
      await atualizarStatusPedido(lojistaId, pedido.id, destino);
      aoMudar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível atualizar o pedido.');
    } finally {
      setOcupado(false);
      setConfirmando(false);
    }
  }

  return (
    <details className={estilos.pedido}>
      <summary className={estilos.resumo}>
        <span className={estilos.codigo}>#{codigoPedido(pedido.id)}</span>
        <span className={`${estilos.status} ${estilos[pedido.status]}`}>
          {rotuloStatus(pedido.status)}
        </span>
        <span className={estilos.total}>{formatarPreco(pedido.totalCentavos)}</span>
        <span className={estilos.meta}>
          {new Date(pedido.criadoEm).toLocaleDateString('pt-BR')} ·{' '}
          {cliente?.nome ?? 'Cliente removido'}
        </span>
      </summary>

      <div className={estilos.corpo}>
        <div className={estilos.colunas}>
          <div>
            <h3 className={estilos.subtitulo}>Cliente</h3>
            <p className={estilos.texto}>
              {cliente ? (
                <>
                  {cliente.nome}
                  <br />
                  {cliente.email}
                </>
              ) : (
                'Conta não encontrada'
              )}
            </p>

            <h3 className={estilos.subtitulo}>Entrega</h3>
            <address className={estilos.texto}>
              {endereco.destinatario}
              <br />
              {endereco.rua}, {endereco.numero}
              {endereco.complemento && ` — ${endereco.complemento}`}
              <br />
              {endereco.bairro} · {endereco.cidade}/{endereco.uf}
              <br />
              CEP {formatarCep(endereco.cep)}
            </address>
          </div>

          <div>
            <h3 className={estilos.subtitulo}>Itens</h3>
            <ul className={estilos.itens}>
              {pedido.itens.map((item) => (
                <li key={`${item.produtoId}-${item.tamanho}`} className={estilos.item}>
                  <span>
                    {item.nomeProduto}
                    <span className={estilos.meta}>
                      {' '}
                      · Tam. {item.tamanho} · Qtd {item.quantidade}
                    </span>
                  </span>
                  <span className={estilos.valor}>
                    {formatarPreco(item.precoUnitarioCentavos * item.quantidade)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {destinos.length > 0 ? (
          <div className={estilos.acoes}>
            {avancos.map((destino) => (
              <Botao key={destino} onClick={() => mudar(destino)} disabled={ocupado}>
                {rotuloAcao(destino)}
              </Botao>
            ))}

            {podeCancelar && !confirmando && (
              <button
                type="button"
                className={estilos.textoBotao}
                onClick={() => setConfirmando(true)}
                disabled={ocupado}
              >
                {rotuloAcao('cancelado')}
              </button>
            )}

            {podeCancelar && confirmando && (
              <div className={estilos.confirmacao}>
                <span>Cancelar e devolver as peças ao estoque?</span>
                <button
                  type="button"
                  className={estilos.textoBotao}
                  onClick={() => mudar('cancelado')}
                  disabled={ocupado}
                >
                  Sim, cancelar
                </button>
                <button
                  type="button"
                  className={estilos.textoBotao}
                  onClick={() => setConfirmando(false)}
                  disabled={ocupado}
                >
                  Voltar
                </button>
              </div>
            )}
          </div>
        ) : (
          <p className={estilos.final}>
            {pedido.status === 'cancelado'
              ? 'Pedido cancelado: as peças voltaram ao estoque.'
              : 'Pedido entregue.'}
          </p>
        )}

        {erro && (
          <p className={estilos.erroAcao} role="alert">
            {erro}
          </p>
        )}
      </div>
    </details>
  );
}
