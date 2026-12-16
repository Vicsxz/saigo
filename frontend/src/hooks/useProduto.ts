import { useCallback, useEffect, useState } from 'react';
import { buscarProduto } from '../services/produtos';
import type { Produto } from '../types';

interface Resultado {
  id: string;
  produto: Produto | null;
  erro: string | null;
}

export function useProduto(id: string | undefined) {
  const [versao, setVersao] = useState(0);
  const [resultado, setResultado] = useState<Resultado | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelado = false;

    buscarProduto(id)
      .then((produto) => {
        if (!cancelado) setResultado({ id, produto, erro: null });
      })
      .catch(() => {
        if (!cancelado)
          setResultado({ id, produto: null, erro: 'Não foi possível carregar a peça.' });
      });

    return () => {
      cancelado = true;
    };
  }, [id, versao]);

  const recarregar = useCallback(() => setVersao((v) => v + 1), []);

  if (!id) return { produto: null, carregando: false, erro: null, recarregar };
  if (!resultado || resultado.id !== id) {
    return { produto: null, carregando: true, erro: null, recarregar };
  }
  return { produto: resultado.produto, carregando: false, erro: resultado.erro, recarregar };
}
