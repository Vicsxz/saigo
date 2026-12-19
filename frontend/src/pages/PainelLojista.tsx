import { useState } from 'react';
import { Link } from 'react-router';
import { Botao } from '../components/Botao';
import { GraficoArea } from '../components/GraficoArea';
import { GraficoBarras } from '../components/GraficoBarras';
import { useAutenticacao } from '../hooks/useAutenticacao';
import { usePedidosLojista } from '../hooks/usePedidosLojista';
import { useProdutos } from '../hooks/useProdutos';
import { gerarDadosDeExemplo } from '../services/exemplo';
import type { StatusPedido } from '../types';
import {
  alertasDeEstoque,
  desempenhoProdutos,
  formatarVariacao,
  pedidosDoPeriodo,
  pedidosDoPeriodoAnterior,
  resumirVendas,
  resumoPorStatus,
  variacaoPercentual,
  vendasPorDia,
} from '../utils/dashboard';
import { formatarPreco, formatarPrecoCompacto } from '../utils/formatarPreco';
import { tempoRelativo } from '../utils/tempo';
import { codigoPedido, rotuloStatus } from '../utils/textosPedido';
import estilos from './PainelLojista.module.css';

const PERIODOS = [
  { dias: 7, rotulo: '7 dias' },
  { dias: 30, rotulo: '30 dias' },
];

/** Quantas linhas mostrar em cada lista antes de resumir o resto. */
const LIMITE_LISTAS = 8;
const LIMITE_ATIVIDADE = 8;

const ROTULOS_RESUMO: Record<StatusPedido, string> = {
  pago: 'Pagos, aguardando envio',
  enviado: 'Enviados',
  entregue: 'Entregues',
  cancelado: 'Cancelados',
};

function rotuloEstoque(quantidade: number): string {
  if (quantidade === 0) return 'Esgotado';
  if (quantidade === 1) return 'Última unidade';
  return `${quantidade} unidades`;
}

/** Cancelado aparece como saída (negativo, em vinho); o resto como entrada. */
function valorDoStatus(status: StatusPedido, totalCentavos: number) {
  if (totalCentavos === 0) return { texto: formatarPreco(0), classe: estilos.neutro };
  if (status === 'cancelado') {
    return { texto: `-${formatarPreco(totalCentavos)}`, classe: estilos.negativo };
  }
  return { texto: `+${formatarPreco(totalCentavos)}`, classe: estilos.positivo };
}

/** Selo de quanto o número mudou em relação ao período anterior. */
function Variacao({ valor }: { valor: number | null }) {
  if (valor === null) {
    return <span className={estilos.semBase}>Sem período anterior para comparar</span>;
  }
  const sobe = valor >= 0;
  return (
    <span className={estilos.variacao}>
      <span className={sobe ? estilos.emAlta : estilos.emQueda}>
        {sobe ? '▲' : '▼'} {formatarVariacao(valor)}
      </span>
      <span className={estilos.textoPeriodo}>no período selecionado</span>
    </span>
  );
}

export function PainelLojista() {
  const { usuario } = useAutenticacao();
  const {
    pedidos,
    carregando: carregandoPedidos,
    erro: erroPedidos,
    recarregar,
  } = usePedidosLojista(usuario?.id);
  // Inclui arquivados: se uma peça arquivada vendeu, ela precisa aparecer no desempenho.
  const {
    produtos,
    carregando: carregandoProdutos,
    erro: erroProdutos,
  } = useProdutos(undefined, true);

  const [dias, setDias] = useState(30);
  const [aba, setAba] = useState<'resumo' | 'atividade'>('resumo');
  const [agora] = useState(() => new Date());
  const [gerando, setGerando] = useState(false);
  const [erroExemplo, setErroExemplo] = useState<string | null>(null);

  // A RotaProtegida garante que existe um lojista; o "if" é só para o TypeScript.
  if (!usuario) return null;
  const lojistaId = usuario.id;

  const carregando = carregandoPedidos || carregandoProdutos;
  const erro = erroPedidos ?? erroProdutos;
  const pronto = !carregando && !erro;
  const semVendas = pronto && pedidos.length === 0;

  const doPeriodo = pedidosDoPeriodo(pedidos, dias, agora);
  const resumo = resumirVendas(doPeriodo);
  const resumoAnterior = resumirVendas(pedidosDoPeriodoAnterior(pedidos, dias, agora));
  const variacaoFaturamento = variacaoPercentual(
    resumo.faturamentoCentavos,
    resumoAnterior.faturamentoCentavos,
  );
  const variacaoPedidos = variacaoPercentual(
    resumo.quantidadePedidos,
    resumoAnterior.quantidadePedidos,
  );

  const porDia = vendasPorDia(doPeriodo, dias, agora);
  const pontosFaturamento = porDia.map((dia) => ({
    rotulo: dia.rotulo,
    valor: dia.totalCentavos,
    descricao: `${dia.rotulo}: ${formatarPreco(dia.totalCentavos)}`,
  }));
  const barrasPedidos = porDia.map((dia) => ({
    rotulo: dia.rotulo,
    valor: dia.pedidos,
    descricao: `${dia.rotulo}: ${dia.pedidos} ${dia.pedidos === 1 ? 'pedido' : 'pedidos'}`,
  }));

  const desempenho = desempenhoProdutos(doPeriodo, produtos);
  const maisVendido = desempenho.at(0)?.unidades ?? 0;
  const parados = desempenho.filter((d) => d.unidades === 0).length;
  const alertas = alertasDeEstoque(produtos);
  const aEnviar = pedidos.filter((p) => p.status === 'pago').length;
  const linhasStatus = resumoPorStatus(doPeriodo);

  async function gerarExemplo() {
    setErroExemplo(null);
    setGerando(true);
    try {
      await gerarDadosDeExemplo(lojistaId);
      recarregar();
    } catch (e) {
      setErroExemplo(e instanceof Error ? e.message : 'Não foi possível gerar os dados.');
    } finally {
      setGerando(false);
    }
  }

  return (
    <section>
      <header className={estilos.topo}>
        <h1 className={estilos.titulo}>Painel</h1>
        {pronto && !semVendas && (
          <div className={estilos.periodos} role="group" aria-label="Período">
            {PERIODOS.map((periodo) => (
              <button
                key={periodo.dias}
                type="button"
                className={
                  periodo.dias === dias
                    ? `${estilos.periodo} ${estilos.periodoAtivo}`
                    : estilos.periodo
                }
                aria-pressed={periodo.dias === dias}
                onClick={() => setDias(periodo.dias)}
              >
                {periodo.rotulo}
              </button>
            ))}
          </div>
        )}
      </header>

      {carregando && <p className={estilos.aviso}>Carregando…</p>}
      {erro && <p className={estilos.erro}>{erro}</p>}

      {semVendas && (
        <div className={estilos.vazio}>
          <p>Ainda não há vendas na loja.</p>
          <p className={estilos.nota}>
            Para ver o painel funcionando, gere pedidos de exemplo dos últimos 60 dias. Isso só está
            disponível enquanto a loja não tem nenhum pedido.
          </p>
          <Botao onClick={gerarExemplo} disabled={gerando}>
            {gerando ? 'Gerando…' : 'Gerar dados de exemplo'}
          </Botao>
          {erroExemplo && (
            <p className={estilos.erro} role="alert">
              {erroExemplo}
            </p>
          )}
        </div>
      )}

      {pronto && !semVendas && (
        <div className={estilos.grade}>
          {/* ---------- Coluna principal ---------- */}
          <div className={estilos.coluna}>
            <article className={estilos.cartao}>
              <h2 className={estilos.rotulo}>Faturamento</h2>
              <div className={estilos.linhaNumero}>
                <p className={estilos.numero}>{formatarPreco(resumo.faturamentoCentavos)}</p>
                <Variacao valor={variacaoFaturamento} />
              </div>
              <GraficoArea
                pontos={pontosFaturamento}
                formatarEixo={formatarPrecoCompacto}
                descricao={`Faturamento por dia nos últimos ${dias} dias`}
              />
            </article>

            <article className={estilos.cartao}>
              <h2 className={estilos.rotulo}>Pedidos</h2>
              <div className={estilos.linhaNumero}>
                <p className={estilos.numero}>{resumo.quantidadePedidos}</p>
                <Variacao valor={variacaoPedidos} />
              </div>
              <p className={estilos.apoio}>
                Ticket médio {formatarPreco(resumo.ticketMedioCentavos)} · {resumo.unidadesVendidas}{' '}
                {resumo.unidadesVendidas === 1 ? 'peça' : 'peças'} vendidas
              </p>
              <GraficoBarras barras={barrasPedidos} formatarEixo={(n) => String(Math.round(n))} />
            </article>

            <article className={estilos.cartao}>
              <h2 className={estilos.rotulo}>Desempenho por peça</h2>
              <ol className={estilos.ranking}>
                {desempenho.slice(0, LIMITE_LISTAS).map((item) => (
                  <li key={item.produtoId} className={estilos.linhaRanking}>
                    <span className={estilos.nome}>{item.nome}</span>
                    <span className={estilos.trilho}>
                      <span
                        className={estilos.preenchimento}
                        style={{
                          width: `${maisVendido > 0 ? (item.unidades / maisVendido) * 100 : 0}%`,
                        }}
                      />
                    </span>
                    <span className={estilos.valor}>
                      {item.unidades} {item.unidades === 1 ? 'peça' : 'peças'}
                    </span>
                  </li>
                ))}
              </ol>
              {desempenho.length > LIMITE_LISTAS && (
                <p className={estilos.nota}>e mais {desempenho.length - LIMITE_LISTAS} peças.</p>
              )}
              {parados > 0 && (
                <p className={estilos.nota}>
                  {parados} {parados === 1 ? 'peça' : 'peças'} sem nenhuma venda neste período.
                </p>
              )}
            </article>
          </div>

          {/* ---------- Coluna lateral ---------- */}
          <div className={estilos.coluna}>
            <article className={estilos.cartao}>
              <h2 className={estilos.rotulo}>A enviar</h2>
              <p className={estilos.numero}>{aEnviar}</p>
              <p className={estilos.apoio}>
                {aEnviar === 0
                  ? 'Nenhum pedido pago aguardando envio.'
                  : aEnviar === 1
                    ? 'pedido pago aguardando envio.'
                    : 'pedidos pagos aguardando envio.'}
              </p>
              <Link to="/lojista/pedidos" className={estilos.link}>
                Ver pedidos →
              </Link>
            </article>

            <article className={estilos.cartao}>
              <div className={estilos.abas} role="tablist" aria-label="Detalhes do período">
                <button
                  type="button"
                  role="tab"
                  aria-selected={aba === 'resumo'}
                  className={aba === 'resumo' ? `${estilos.aba} ${estilos.abaAtiva}` : estilos.aba}
                  onClick={() => setAba('resumo')}
                >
                  Resumo
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={aba === 'atividade'}
                  className={
                    aba === 'atividade' ? `${estilos.aba} ${estilos.abaAtiva}` : estilos.aba
                  }
                  onClick={() => setAba('atividade')}
                >
                  Atividade
                </button>
              </div>

              {aba === 'resumo' ? (
                <>
                  <ul className={estilos.resumoLista}>
                    {linhasStatus.map((linha) => {
                      const valor = valorDoStatus(linha.status, linha.totalCentavos);
                      return (
                        <li key={linha.status} className={estilos.linhaResumo}>
                          <span className={estilos.contagem}>{linha.quantidade}</span>
                          <span>{ROTULOS_RESUMO[linha.status]}</span>
                          <span className={valor.classe}>{valor.texto}</span>
                        </li>
                      );
                    })}
                  </ul>
                  <p className={estilos.totalLinha}>
                    <span>Faturamento no período</span>
                    <span>{formatarPreco(resumo.faturamentoCentavos)}</span>
                  </p>
                </>
              ) : doPeriodo.length === 0 ? (
                <p className={estilos.nota}>Nenhum pedido neste período.</p>
              ) : (
                <ul className={estilos.atividade}>
                  {doPeriodo.slice(0, LIMITE_ATIVIDADE).map((pedido) => (
                    <li key={pedido.id} className={estilos.itemAtividade}>
                      <span className={estilos.codigo}>#{codigoPedido(pedido.id)}</span>
                      <span className={estilos.quem}>
                        {pedido.cliente?.nome ?? 'Cliente removido'} · {rotuloStatus(pedido.status)}
                      </span>
                      <span className={estilos.valor}>{formatarPreco(pedido.totalCentavos)}</span>
                      <span className={estilos.quando}>
                        {tempoRelativo(new Date(pedido.criadoEm), agora)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </article>

            <article className={estilos.cartao}>
              <h2 className={estilos.rotulo}>Estoque baixo</h2>
              {alertas.length === 0 ? (
                <p className={estilos.nota}>Nenhum tamanho acabando.</p>
              ) : (
                <>
                  <ul className={estilos.alertas}>
                    {alertas.slice(0, LIMITE_LISTAS).map((alerta) => (
                      <li key={`${alerta.produtoId}-${alerta.tamanho}`}>
                        <Link to={`/produto/${alerta.produtoId}`} className={estilos.alerta}>
                          <span>
                            {alerta.nome} · {alerta.tamanho}
                          </span>
                          <span
                            className={alerta.quantidade === 0 ? estilos.esgotado : estilos.ultima}
                          >
                            {rotuloEstoque(alerta.quantidade)}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {alertas.length > LIMITE_LISTAS && (
                    <p className={estilos.nota}>e mais {alertas.length - LIMITE_LISTAS}.</p>
                  )}
                </>
              )}
            </article>
          </div>
        </div>
      )}
    </section>
  );
}
