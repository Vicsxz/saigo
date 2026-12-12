import { useEffect, useMemo, useState, type ReactNode } from 'react';
import type { ItemCarrinho } from '../types';
import * as regras from '../utils/carrinho';
import { CarrinhoContexto, type ValorCarrinho } from './carrinhoContexto';

const CHAVE = 'saigo:carrinho';

function lerCarrinhoSalvo(): ItemCarrinho[] {
  try {
    const texto = localStorage.getItem(CHAVE);
    if (!texto) return [];
    const dados: unknown = JSON.parse(texto);
    return Array.isArray(dados) ? dados.filter(regras.ehItemCarrinho) : [];
  } catch {
    return [];
  }
}

export function CarrinhoProvider({ children }: { children: ReactNode }) {
  const [itens, setItens] = useState<ItemCarrinho[]>(lerCarrinhoSalvo);
  const [aberta, setAberta] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(itens));
    } catch {
      // Armazenamento cheio ou bloqueado: a sacola segue funcionando só na memória.
    }
  }, [itens]);

  const valor = useMemo<ValorCarrinho>(
    () => ({
      itens,
      quantidadeTotal: regras.contarItens(itens),
      adicionar: (item, limite) => setItens((atual) => regras.adicionarItem(atual, item, limite)),
      alterarQuantidade: (produtoId, tamanho, quantidade, limite) =>
        setItens((atual) =>
          regras.alterarQuantidade(atual, produtoId, tamanho, quantidade, limite),
        ),
      remover: (produtoId, tamanho) =>
        setItens((atual) => regras.removerItem(atual, produtoId, tamanho)),
      esvaziar: () => setItens([]),
      aberta,
      abrir: () => setAberta(true),
      fechar: () => setAberta(false),
    }),
    [itens, aberta],
  );

  return <CarrinhoContexto value={valor}>{children}</CarrinhoContexto>;
}
