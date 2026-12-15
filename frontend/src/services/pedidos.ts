import { banco, salvarPedidos, simularRede } from '../mocks/banco';
import type { Endereco, ItemCarrinho, ItemPedido, Pedido } from '../types';
import {
  calcularTotal,
  enderecoValido,
  normalizarEndereco,
  verificarEstoque,
  type ProblemaEstoque,
} from '../utils/checkout';

/** Lançado quando algum item da sacola não tem mais estoque na hora de confirmar. */
export class ErroEstoque extends Error {
  readonly problemas: ProblemaEstoque[];

  constructor(problemas: ProblemaEstoque[]) {
    super('Alguns itens não estão mais disponíveis.');
    this.name = 'ErroEstoque';
    this.problemas = problemas;
  }
}

/**
 * Cria o pedido (pagamento simulado: já nasce como "pago").
 * Confere tudo antes de mexer em qualquer coisa: ou o pedido inteiro é criado
 * e o estoque baixa, ou nada muda.
 */
export async function criarPedido(
  clienteId: string,
  itens: ItemCarrinho[],
  endereco: Endereco,
): Promise<Pedido> {
  await simularRede(null);

  const cliente = banco.usuarios.find((u) => u.id === clienteId && u.papel === 'cliente');
  if (!cliente) throw new Error('Só clientes podem fazer pedidos.');
  if (itens.length === 0) throw new Error('A sacola está vazia.');
  if (!enderecoValido(endereco)) throw new Error('Endereço inválido.');

  const problemas = verificarEstoque(itens, banco.produtos);
  if (problemas.length > 0) throw new ErroEstoque(problemas);

  const itensPedido: ItemPedido[] = [];
  for (const item of itens) {
    const produto = banco.produtos.find((p) => p.id === item.produtoId);
    if (!produto) throw new Error(`Produto ${item.produtoId} não encontrado`);

    // Baixa o estoque e "congela" nome e preço do produto neste momento.
    produto.estoque[item.tamanho] = (produto.estoque[item.tamanho] ?? 0) - item.quantidade;
    itensPedido.push({
      produtoId: produto.id,
      nomeProduto: produto.nome,
      tamanho: item.tamanho,
      quantidade: item.quantidade,
      precoUnitarioCentavos: produto.precoCentavos,
    });
  }

  const pedido: Pedido = {
    id: crypto.randomUUID(),
    clienteId,
    itens: itensPedido,
    totalCentavos: calcularTotal(itensPedido),
    endereco: normalizarEndereco(endereco),
    status: 'pago',
    criadoEm: new Date().toISOString(),
  };
  banco.pedidos.push(pedido);
  salvarPedidos();
  return structuredClone(pedido);
}

/** Pedidos de um cliente, do mais novo para o mais antigo. */
export async function listarPedidosDoCliente(clienteId: string): Promise<Pedido[]> {
  const resultado = banco.pedidos
    .filter((p) => p.clienteId === clienteId)
    .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
  return simularRede(resultado);
}

/** Só devolve o pedido se ele for desse cliente (o back vai checar igual). */
export async function buscarPedido(id: string, clienteId: string): Promise<Pedido | null> {
  const pedido = banco.pedidos.find((p) => p.id === id && p.clienteId === clienteId) ?? null;
  return simularRede(pedido);
}
