import { useCallback, useEffect, useState } from 'react';
import { listarProdutos } from '../services/produtos';
import type { Categoria, Produto } from '../types';

interface Resultado {
  chave: string;
  produtos: Produto[];
  erro: string | null;
}

/** `incluirArquivados` é só para o lojista. `recarregar` busca de novo sem piscar a lista. */
export function useProdutos(categoria?: Categoria, incluirArquivados = false) {
  const chave = `${categoria ?? 'todas'}|${incluirArquivados ? 'todos' : 'ativos'}`;
  const [versao, setVersao] = useState(0);
  const [resultado, setResultado] = useState<Resultado | null>(null);

  useEffect(() => {
    let cancelado = false;

    listarProdutos({ categoria, incluirArquivados })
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
  }, [categoria, incluirArquivados, chave, versao]);

  const recarregar = useCallback(() => setVersao((v) => v + 1), []);

  // Enquanto a resposta guardada não for da busca atual, está carregando.
  if (!resultado || resultado.chave !== chave) {
    return { produtos: [], carregando: true, erro: null, recarregar };
  }
  return { produtos: resultado.produtos, carregando: false, erro: resultado.erro, recarregar };
}
