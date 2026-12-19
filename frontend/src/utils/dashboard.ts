import type { Pedido, Produto, StatusPedido } from '../types';

/** Vendas de verdade: pedido cancelado não conta. */
export function pedidosValidos<T extends Pick<Pedido, 'status'>>(pedidos: T[]): T[] {
  return pedidos.filter((p) => p.status !== 'cancelado');
}

/** "2026-12-19", no fuso do navegador. */
export function chaveDia(data: Date): string {
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${mes}-${dia}`;
}

/** Começo do primeiro dia do período. O período inclui hoje: 7 dias = hoje e os 6 anteriores. */
function inicioDoPeriodo(dias: number, agora: Date): Date {
  return new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() - (dias - 1));
}

export function pedidosDoPeriodo<T extends Pick<Pedido, 'criadoEm'>>(
  pedidos: T[],
  dias: number,
  agora: Date,
): T[] {
  const inicio = inicioDoPeriodo(dias, agora).getTime();
  return pedidos.filter((p) => new Date(p.criadoEm).getTime() >= inicio);
}

export interface ResumoVendas {
  faturamentoCentavos: number;
  quantidadePedidos: number;
  ticketMedioCentavos: number;
  unidadesVendidas: number;
}

export function resumirVendas(pedidos: Pedido[]): ResumoVendas {
  const validos = pedidosValidos(pedidos);
  const faturamentoCentavos = validos.reduce((soma, p) => soma + p.totalCentavos, 0);
  const unidadesVendidas = validos.reduce(
    (soma, p) => soma + p.itens.reduce((parcial, item) => parcial + item.quantidade, 0),
    0,
  );
  return {
    faturamentoCentavos,
    quantidadePedidos: validos.length,
    ticketMedioCentavos: validos.length > 0 ? Math.round(faturamentoCentavos / validos.length) : 0,
    unidadesVendidas,
  };
}

export interface VendaDoDia {
  dia: string; // "2026-12-19"
  rotulo: string; // "19/12"
  totalCentavos: number;
  pedidos: number;
}

/** Uma entrada por dia, do mais antigo ao de hoje, inclusive os dias sem venda. */
export function vendasPorDia(pedidos: Pedido[], dias: number, agora: Date): VendaDoDia[] {
  const inicio = inicioDoPeriodo(dias, agora);
  const lista: VendaDoDia[] = [];
  const porDia = new Map<string, VendaDoDia>();

  for (let i = 0; i < dias; i++) {
    const data = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i);
    const entrada: VendaDoDia = {
      dia: chaveDia(data),
      rotulo: `${String(data.getDate()).padStart(2, '0')}/${String(data.getMonth() + 1).padStart(2, '0')}`,
      totalCentavos: 0,
      pedidos: 0,
    };
    lista.push(entrada);
    porDia.set(entrada.dia, entrada);
  }

  for (const pedido of pedidosValidos(pedidos)) {
    const entrada = porDia.get(chaveDia(new Date(pedido.criadoEm)));
    if (entrada) {
      entrada.totalCentavos += pedido.totalCentavos;
      entrada.pedidos += 1;
    }
  }

  return lista;
}

export interface DesempenhoProduto {
  produtoId: string;
  nome: string;
  unidades: number;
  receitaCentavos: number;
}

/**
 * Todos os produtos à venda, com o que venderam nos pedidos recebidos (zero se nada),
 * mais os arquivados que tiveram venda. Mais vendidos primeiro, parados por último.
 */
export function desempenhoProdutos(pedidos: Pedido[], produtos: Produto[]): DesempenhoProduto[] {
  const mapa = new Map<string, DesempenhoProduto>();

  for (const produto of produtos) {
    if (!produto.arquivado) {
      mapa.set(produto.id, {
        produtoId: produto.id,
        nome: produto.nome,
        unidades: 0,
        receitaCentavos: 0,
      });
    }
  }

  for (const pedido of pedidosValidos(pedidos)) {
    for (const item of pedido.itens) {
      let entrada = mapa.get(item.produtoId);
      if (!entrada) {
        entrada = {
          produtoId: item.produtoId,
          nome: item.nomeProduto,
          unidades: 0,
          receitaCentavos: 0,
        };
        mapa.set(item.produtoId, entrada);
      }
      entrada.unidades += item.quantidade;
      entrada.receitaCentavos += item.precoUnitarioCentavos * item.quantidade;
    }
  }

  return [...mapa.values()].sort(
    (a, b) =>
      b.unidades - a.unidades ||
      b.receitaCentavos - a.receitaCentavos ||
      a.nome.localeCompare(b.nome),
  );
}

export interface AlertaEstoque {
  produtoId: string;
  nome: string;
  tamanho: string;
  quantidade: number;
}

/** Até quantas unidades um tamanho é considerado "acabando". */
export const LIMITE_ESTOQUE_BAIXO = 1;

/** Tamanhos acabando ou esgotados dos produtos à venda. Os mais urgentes primeiro. */
export function alertasDeEstoque(
  produtos: Produto[],
  limite: number = LIMITE_ESTOQUE_BAIXO,
): AlertaEstoque[] {
  const alertas: AlertaEstoque[] = [];

  for (const produto of produtos) {
    if (produto.arquivado) continue;
    for (const [tamanho, quantidade] of Object.entries(produto.estoque)) {
      if (quantidade <= limite) {
        alertas.push({ produtoId: produto.id, nome: produto.nome, tamanho, quantidade });
      }
    }
  }

  return alertas.sort(
    (a, b) =>
      a.quantidade - b.quantidade ||
      a.nome.localeCompare(b.nome) ||
      a.tamanho.localeCompare(b.tamanho),
  );
}

/** Os pedidos do período imediatamente anterior, do mesmo tamanho (para comparar). */
export function pedidosDoPeriodoAnterior<T extends Pick<Pedido, 'criadoEm'>>(
  pedidos: T[],
  dias: number,
  agora: Date,
): T[] {
  const inicioAnterior = inicioDoPeriodo(dias * 2, agora).getTime();
  const inicioAtual = inicioDoPeriodo(dias, agora).getTime();
  return pedidos.filter((p) => {
    const momento = new Date(p.criadoEm).getTime();
    return momento >= inicioAnterior && momento < inicioAtual;
  });
}

/** Quanto mudou, em %. Devolve null quando não há base de comparação (anterior zerado). */
export function variacaoPercentual(atual: number, anterior: number): number | null {
  if (anterior === 0) return null;
  return ((atual - anterior) / anterior) * 100;
}

/** 1.54 vira "+1,5%"; -3.26 vira "-3,3%". */
export function formatarVariacao(valor: number): string {
  const sinal = valor > 0 ? '+' : valor < 0 ? '-' : '';
  return `${sinal}${Math.abs(valor).toFixed(1).replace('.', ',')}%`;
}

export interface LinhaStatus {
  status: StatusPedido;
  quantidade: number;
  totalCentavos: number;
}

const ORDEM_STATUS: StatusPedido[] = ['pago', 'enviado', 'entregue', 'cancelado'];

/** Quantos pedidos e quanto dinheiro há em cada status, sempre nesta ordem. */
export function resumoPorStatus(pedidos: Pedido[]): LinhaStatus[] {
  return ORDEM_STATUS.map((status) => {
    const doStatus = pedidos.filter((p) => p.status === status);
    return {
      status,
      quantidade: doStatus.length,
      totalCentavos: doStatus.reduce((soma, p) => soma + p.totalCentavos, 0),
    };
  });
}
