import type { Pedido, StatusPedido } from '../types';

/** Para onde um pedido pode ir a partir de cada status. Entregue e cancelado são finais. */
const PROXIMOS: Record<StatusPedido, StatusPedido[]> = {
  pago: ['enviado', 'cancelado'],
  enviado: ['entregue', 'cancelado'],
  entregue: [],
  cancelado: [],
};

export function proximosStatus(status: StatusPedido): StatusPedido[] {
  return PROXIMOS[status];
}

export function podeMudarStatus(de: StatusPedido, para: StatusPedido): boolean {
  return PROXIMOS[de].includes(para);
}

/** Texto do botão que leva o pedido a esse status. */
export function rotuloAcao(destino: StatusPedido): string {
  switch (destino) {
    case 'enviado':
      return 'Marcar como enviado';
    case 'entregue':
      return 'Marcar como entregue';
    case 'cancelado':
      return 'Cancelar pedido';
    case 'pago':
      return 'Marcar como pago';
  }
}

export type FiltroStatus = StatusPedido | 'todos';

export function filtrarPorStatus<T extends Pick<Pedido, 'status'>>(
  pedidos: T[],
  filtro: FiltroStatus,
): T[] {
  return filtro === 'todos' ? pedidos : pedidos.filter((p) => p.status === filtro);
}

export function contarPorStatus(pedidos: Pick<Pedido, 'status'>[]): Record<FiltroStatus, number> {
  const contagem: Record<FiltroStatus, number> = {
    todos: pedidos.length,
    pago: 0,
    enviado: 0,
    entregue: 0,
    cancelado: 0,
  };
  for (const pedido of pedidos) contagem[pedido.status] += 1;
  return contagem;
}
