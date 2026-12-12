import { useEffect, useState } from 'react';
import { buscarProdutosPorIds } from '../services/produtos';
import type { Produto } from '../types';

interface Resultado {
  chave: string;
  produtos: Produto[];
  erro: string | null;
}

export function useProdutosDaSacola(ids: string[]) {
  // Ids únicos e ordenados: mudar só a quantidade não dispara nova busca.
  const chave = [...new Set(ids)].sort().join(',');
  const [resultado, setResultado] = useState<Resultado | null>(null);

  useEffect(() => {
    if (!chave) return;
    let cancelado = false;

    buscarProdutosPorIds(chave.split(','))
      .then((produtos) => {
        if (!cancelado) setResultado({ chave, produtos, erro: null });
      })
      .catch(() => {
        if (!cancelado)
          setResultado({ chave, produtos: [], erro: 'Não foi possível carregar a sacola.' });
      });

    return () => {
      cancelado = true;
    };
  }, [chave]);

  if (!chave) return { produtos: [], carregando: false, erro: null };
  if (!resultado || resultado.chave !== chave)
    return { produtos: [], carregando: true, erro: null };
  return { produtos: resultado.produtos, carregando: false, erro: resultado.erro };
}
