import type { Endereco, ItemPedido, Pedido, Produto, StatusPedido } from '../types';
import { calcularTotal } from '../utils/checkout';

/** Quantos dias para trás os pedidos de exemplo se espalham. */
const DIAS_DE_HISTORICO = 60;

/** Sorteio simples (mulberry32): a mesma semente dá sempre a mesma sequência. */
function criarSorteio(semente: number): () => number {
  let estado = semente >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ENDERECO_EXEMPLO: Endereco = {
  destinatario: 'Cliente Exemplo',
  cep: '01310100',
  rua: 'Av. Paulista',
  numero: '1000',
  complemento: '',
  bairro: 'Bela Vista',
  cidade: 'São Paulo',
  uf: 'SP',
};

/** Pedidos antigos já foram entregues; os recentes ainda estão sendo tratados. */
function statusPelaIdade(diasAtras: number, sorteio: number): StatusPedido {
  if (sorteio < 0.08) return 'cancelado';
  if (diasAtras >= 6) return 'entregue';
  if (diasAtras >= 2) return 'enviado';
  return 'pago';
}

/**
 * Pedidos inventados dos últimos 60 dias, só para demonstrar o painel.
 * Não mexem no estoque: o estoque atual já é o "depois das vendas".
 */
export function gerarPedidosExemplo(
  produtos: Produto[],
  clienteId: string,
  agora: Date,
  quantidade = 90,
  semente = 2026,
): Pedido[] {
  const sorteio = criarSorteio(semente);
  const disponiveis = produtos.filter((p) => !p.arquivado && Object.keys(p.estoque).length > 0);
  if (disponiveis.length === 0) return [];

  const pedidos: Pedido[] = [];

  for (let n = 0; n < quantidade; n++) {
    const diasAtras = Math.floor(sorteio() * DIAS_DE_HISTORICO);
    const hora = 9 + Math.floor(sorteio() * 12);
    const minuto = Math.floor(sorteio() * 60);
    const data = new Date(
      agora.getFullYear(),
      agora.getMonth(),
      agora.getDate() - diasAtras,
      hora,
      minuto,
    );
    const criadoEm = data > agora ? agora : data;

    const itens: ItemPedido[] = [];
    const linhas = 1 + Math.floor(sorteio() * 3);
    for (let i = 0; i < linhas; i++) {
      // Elevar ao quadrado empurra o sorteio para os primeiros produtos: eles vendem mais.
      const produto = disponiveis.at(Math.floor(sorteio() ** 2 * disponiveis.length));
      if (!produto) continue;

      const tamanhos = Object.keys(produto.estoque);
      const tamanho = tamanhos.at(Math.floor(sorteio() * tamanhos.length));
      if (!tamanho) continue;

      const existente = itens.find((x) => x.produtoId === produto.id && x.tamanho === tamanho);
      if (existente) {
        existente.quantidade += 1;
      } else {
        itens.push({
          produtoId: produto.id,
          nomeProduto: produto.nome,
          tamanho,
          quantidade: 1,
          precoUnitarioCentavos: produto.precoCentavos,
        });
      }
    }
    if (itens.length === 0) continue;

    pedidos.push({
      id: crypto.randomUUID(),
      clienteId,
      itens,
      totalCentavos: calcularTotal(itens),
      endereco: { ...ENDERECO_EXEMPLO },
      status: statusPelaIdade(diasAtras, sorteio()),
      criadoEm: criadoEm.toISOString(),
    });
  }

  return pedidos;
}
