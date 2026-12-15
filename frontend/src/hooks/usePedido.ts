import { useEffect, useState } from 'react';
import { buscarPedido } from '../services/pedidos';
import type { Pedido } from '../types';

interface Resultado {
  chave: string;
  pedido: Pedido | null;
  erro: string | null;
}

export function usePedido(id: string | undefined, clienteId: string | undefined) {
  const chave = id && clienteId ? `${clienteId}:${id}` : '';
  const [resultado, setResultado] = useState<Resultado | null>(null);

  useEffect(() => {
    if (!id || !clienteId) return;
    let cancelado = false;

    buscarPedido(id, clienteId)
      .then((pedido) => {
        if (!cancelado) setResultado({ chave, pedido, erro: null });
      })
      .catch(() => {
        if (!cancelado)
          setResultado({ chave, pedido: null, erro: 'Não foi possível carregar o pedido.' });
      });

    return () => {
      cancelado = true;
    };
  }, [id, clienteId, chave]);

  if (!chave) return { pedido: null, carregando: false, erro: null };
  if (!resultado || resultado.chave !== chave)
    return { pedido: null, carregando: true, erro: null };
  return { pedido: resultado.pedido, carregando: false, erro: resultado.erro };
}
