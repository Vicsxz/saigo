import { useCallback, useEffect, useState } from 'react';
import { listarTodosPedidos, type PedidoDoLojista } from '../services/pedidos';

interface Resultado {
  lojistaId: string;
  pedidos: PedidoDoLojista[];
  erro: string | null;
}

/** `recarregar` busca de novo sem piscar a lista. */
export function usePedidosLojista(lojistaId: string | undefined) {
  const [versao, setVersao] = useState(0);
  const [resultado, setResultado] = useState<Resultado | null>(null);

  useEffect(() => {
    if (!lojistaId) return;
    let cancelado = false;

    listarTodosPedidos(lojistaId)
      .then((pedidos) => {
        if (!cancelado) setResultado({ lojistaId, pedidos, erro: null });
      })
      .catch(() => {
        if (!cancelado)
          setResultado({ lojistaId, pedidos: [], erro: 'Não foi possível carregar os pedidos.' });
      });

    return () => {
      cancelado = true;
    };
  }, [lojistaId, versao]);

  const recarregar = useCallback(() => setVersao((v) => v + 1), []);

  if (!lojistaId) return { pedidos: [], carregando: false, erro: null, recarregar };
  if (!resultado || resultado.lojistaId !== lojistaId) {
    return { pedidos: [], carregando: true, erro: null, recarregar };
  }
  return { pedidos: resultado.pedidos, carregando: false, erro: resultado.erro, recarregar };
}
