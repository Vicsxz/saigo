import { useEffect, useState } from 'react';
import { listarProdutos } from '../services/produtos';
import type { Categoria, Produto } from '../types';

interface Resultado {
  chave: string;
  produtos: Produto[];
  erro: string | null;
}

export function useProdutos(categoria?: Categoria) {
  const chave = categoria ?? 'todas';
  const [resultado, setResultado] = useState<Resultado | null>(null);

  useEffect(() => {
    let cancelado = false;

    listarProdutos({ categoria })
      .then((produtos) => {
        if (!cancelado) setResultado({ chave, produtos, erro: null });
      })
      .catch(() => {
        if (!cancelado) {
          setResultado({ chave, produtos: [], erro: 'Não foi possível carregar os produtos.' });
        }
      });

    return () => {
      cancelado = true;
    };
  }, [categoria, chave]);

  // Enquanto a resposta guardada não for da categoria atual, está carregando.
  if (!resultado || resultado.chave !== chave) {
    return { produtos: [], carregando: true, erro: null };
  }
  return { produtos: resultado.produtos, carregando: false, erro: resultado.erro };
}
