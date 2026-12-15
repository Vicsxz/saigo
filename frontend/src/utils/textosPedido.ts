import type { StatusPedido } from '../types';
import { somenteDigitos, type ProblemaEstoque } from './checkout';

/** "01310100" vira "01310-100". Aceita texto parcial, para usar enquanto a pessoa digita. */
export function formatarCep(texto: string): string {
  const digitos = somenteDigitos(texto).slice(0, 8);
  return digitos.length > 5 ? `${digitos.slice(0, 5)}-${digitos.slice(5)}` : digitos;
}

/** Frase que explica à pessoa o que aconteceu com um item da sacola. */
export function descreverProblema(problema: ProblemaEstoque, nomeProduto: string): string {
  const base = `${nomeProduto} (tamanho ${problema.tamanho})`;
  if (problema.motivo === 'indisponivel') return `${base} não está mais à venda.`;
  if (problema.motivo === 'esgotado') return `${base} esgotou.`;
  return `${base}: só ${problema.disponivel} em estoque.`;
}

const ROTULOS_STATUS: Record<StatusPedido, string> = {
  pago: 'Pago',
  enviado: 'Enviado',
  entregue: 'Entregue',
  cancelado: 'Cancelado',
};

export function rotuloStatus(status: StatusPedido): string {
  return ROTULOS_STATUS[status];
}

/** Código curto para mostrar à pessoa, em vez do id inteiro. */
export function codigoPedido(id: string): string {
  return id.slice(0, 8).toUpperCase();
}
