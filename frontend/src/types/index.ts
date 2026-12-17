// ---------- Produto ----------

export type Categoria = 'roupas' | 'tenis' | 'acessorios';

/** Tamanho em texto, porque roupa usa letra (P, M, G) e tênis usa número (38, 39...). */
export type Tamanho = string;

/** Quantidade em estoque de cada tamanho. Ex.: { P: 3, M: 0, G: 5 } */
export type EstoquePorTamanho = Record<Tamanho, number>;

export interface Produto {
  id: string;
  nome: string;
  descricao: string;
  precoCentavos: number;
  categoria: Categoria;
  fotos: string[];
  estoque: EstoquePorTamanho;
  arquivado: boolean;
  criadoEm: string; // data em ISO, ex.: "2026-12-12T12:00:00.000Z"
}

// ---------- Carrinho ----------

export interface ItemCarrinho {
  produtoId: string;
  tamanho: Tamanho;
  quantidade: number;
}

// ---------- Pedido ----------

export type StatusPedido = 'pago' | 'enviado' | 'entregue' | 'cancelado';

/** Cópia do produto no momento da compra: não muda se o produto mudar depois. */
export interface ItemPedido {
  produtoId: string;
  nomeProduto: string;
  tamanho: Tamanho;
  quantidade: number;
  precoUnitarioCentavos: number;
}

export interface Pedido {
  id: string;
  clienteId: string;
  itens: ItemPedido[];
  totalCentavos: number;
  endereco: Endereco;
  status: StatusPedido;
  criadoEm: string;
}

// ---------- Usuário ----------

export type Papel = 'cliente' | 'lojista';

/** Usuário como o front enxerga: nunca tem senha. */
export interface Usuario {
  id: string;
  nome: string;
  email: string;
  papel: Papel;
  endereco?: Endereco;
  foto?: string;
  criadoEm: string;
}

// ---------- Endereço ----------

/** Endereço de entrega. O CEP é guardado só com dígitos (ex.: "01310100"). */
export interface Endereco {
  destinatario: string;
  cep: string;
  rua: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  uf: string;
}
