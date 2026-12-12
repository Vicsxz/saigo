import type { Produto } from '../types';

function foto(texto: string): string {
  return `https://placehold.co/600x800/111111/e5e5e5?text=${encodeURIComponent(texto)}`;
}

export const produtosIniciais: Produto[] = [
  {
    id: 'p1',
    nome: 'Jaqueta Bomber Desfiada',
    descricao: 'Bomber em nylon lavado com barra desfiada e forro laranja.',
    precoCentavos: 34990,
    categoria: 'roupas',
    fotos: [foto('Jaqueta Bomber')],
    estoque: { P: 2, M: 4, G: 0 },
    arquivado: false,
    criadoEm: '2026-12-01T12:00:00.000Z',
  },
  {
    id: 'p2',
    nome: 'Calça Cargo Gasta',
    descricao: 'Cargo de sarja com tingimento irregular e bolsos laterais.',
    precoCentavos: 22990,
    categoria: 'roupas',
    fotos: [foto('Calca Cargo')],
    estoque: { '38': 3, '40': 5, '42': 1 },
    arquivado: false,
    criadoEm: '2026-12-03T12:00:00.000Z',
  },
  {
    id: 'p3',
    nome: 'Tênis Plataforma Cinza',
    descricao: 'Solado alto de borracha, cabedal em camurça cinza envelhecida.',
    precoCentavos: 41990,
    categoria: 'tenis',
    fotos: [foto('Tenis Plataforma')],
    estoque: { '38': 1, '39': 0, '40': 2, '41': 3, '42': 0 },
    arquivado: false,
    criadoEm: '2026-12-05T12:00:00.000Z',
  },
  {
    id: 'p4',
    nome: 'Tênis Runner Desconstruído',
    descricao: 'Runner com costuras aparentes e recortes assimétricos.',
    precoCentavos: 38990,
    categoria: 'tenis',
    fotos: [foto('Tenis Runner')],
    estoque: { '39': 2, '40': 2, '41': 1 },
    arquivado: false,
    criadoEm: '2026-12-07T12:00:00.000Z',
  },
  {
    id: 'p5',
    nome: 'Colar Corrente Oxidada',
    descricao: 'Corrente grossa de aço com acabamento oxidado.',
    precoCentavos: 8990,
    categoria: 'acessorios',
    fotos: [foto('Colar Corrente')],
    estoque: { Único: 10 },
    arquivado: false,
    criadoEm: '2026-12-08T12:00:00.000Z',
  },
  {
    id: 'p6',
    nome: 'Bolsa Transversal Couro Velho',
    descricao: 'Bolsa pequena em couro com marcas de uso propositais.',
    precoCentavos: 15990,
    categoria: 'acessorios',
    fotos: [foto('Bolsa Transversal')],
    estoque: { Único: 0 },
    arquivado: true,
    criadoEm: '2026-11-20T12:00:00.000Z',
  },
];
