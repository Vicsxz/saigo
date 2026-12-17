import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useAutenticacao } from '../hooks/useAutenticacao';
import type { ItemCarrinho } from '../types';
import * as regras from '../utils/carrinho';
import { DONO_VISITANTE, chaveDoCarrinho, mesclarCarrinhos } from '../utils/carrinhoUsuario';
import { CarrinhoContexto, type ValorCarrinho } from './carrinhoContexto';

/** A sacola é de quem está logado (ou do visitante). `dono` null = ainda descobrindo quem é. */
interface Estado {
  dono: string | null;
  itens: ItemCarrinho[];
  /** Verdadeiro logo depois de o visitante entrar numa conta e levar a sacola junto. */
  limparVisitante: boolean;
}

function lerCarrinho(dono: string): ItemCarrinho[] {
  try {
    const texto = localStorage.getItem(chaveDoCarrinho(dono));
    if (!texto) return [];
    const dados: unknown = JSON.parse(texto);
    return Array.isArray(dados) ? dados.filter(regras.ehItemCarrinho) : [];
  } catch {
    return [];
  }
}

function guardarCarrinho(dono: string, itens: ItemCarrinho[]): void {
  try {
    if (itens.length === 0) localStorage.removeItem(chaveDoCarrinho(dono));
    else localStorage.setItem(chaveDoCarrinho(dono), JSON.stringify(itens));
  } catch {
    // Armazenamento cheio ou bloqueado: a sacola segue funcionando só na memória.
  }
}

/** Carrega a sacola de quem passou a estar logado (ou sem login). */
function trocarDono(anterior: Estado, dono: string | null): Estado {
  if (dono === null) return { dono: null, itens: [], limparVisitante: false };

  const proprios = lerCarrinho(dono);

  // Quem estava como visitante e entrou numa conta leva a sacola junto.
  if (anterior.dono === DONO_VISITANTE && dono !== DONO_VISITANTE) {
    return { dono, itens: mesclarCarrinhos(proprios, anterior.itens), limparVisitante: true };
  }
  return { dono, itens: proprios, limparVisitante: false };
}

function comItens(mudar: (itens: ItemCarrinho[]) => ItemCarrinho[]) {
  return (atual: Estado): Estado => ({ ...atual, itens: mudar(atual.itens) });
}

export function CarrinhoProvider({ children }: { children: ReactNode }) {
  const { usuario, carregando } = useAutenticacao();
  const dono = carregando ? null : (usuario?.id ?? DONO_VISITANTE);

  const [estado, setEstado] = useState<Estado>({ dono: null, itens: [], limparVisitante: false });
  const [aberta, setAberta] = useState(false);

  // Mudou quem está logado (entrou, saiu, trocou de conta): troca também a sacola.
  if (dono !== estado.dono) {
    setEstado(trocarDono(estado, dono));
  }

  useEffect(() => {
    if (estado.dono === null) return;
    guardarCarrinho(estado.dono, estado.itens);
    if (estado.limparVisitante) guardarCarrinho(DONO_VISITANTE, []);
  }, [estado]);

  const itens = estado.itens;

  const valor = useMemo<ValorCarrinho>(
    () => ({
      itens,
      quantidadeTotal: regras.contarItens(itens),
      adicionar: (item, limite) =>
        setEstado(comItens((atual) => regras.adicionarItem(atual, item, limite))),
      alterarQuantidade: (produtoId, tamanho, quantidade, limite) =>
        setEstado(
          comItens((atual) =>
            regras.alterarQuantidade(atual, produtoId, tamanho, quantidade, limite),
          ),
        ),
      remover: (produtoId, tamanho) =>
        setEstado(comItens((atual) => regras.removerItem(atual, produtoId, tamanho))),
      esvaziar: () => setEstado(comItens(() => [])),
      aberta,
      abrir: () => setAberta(true),
      fechar: () => setAberta(false),
    }),
    [itens, aberta],
  );

  return <CarrinhoContexto value={valor}>{children}</CarrinhoContexto>;
}
