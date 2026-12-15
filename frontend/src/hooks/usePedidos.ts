import { useEffect, useState } from 'react';
import { listarPedidosDoCliente } from '../services/pedidos';
import type { Pedido } from '../types';

interface Resultado {
  clienteId: string;
  pedidos: Pedido[];
  erro: string | null;
}

export function usePedidos(clienteId: string | undefined) {
  const [resultado, setResultado] = useState<Resultado | null>(null);

  useEffect(() => {
    if (!clienteId) return;
    let cancelado = false;

    listarPedidosDoCliente(clienteId)
      .then((pedidos) => {
        if (!cancelado) setResultado({ clienteId, pedidos, erro: null });
      })
      .catch(() => {
        if (!cancelado)
          setResultado({ clienteId, pedidos: [], erro: 'Não foi possível carregar seus pedidos.' });
      });

    return () => {
      cancelado = true;
    };
  }, [clienteId]);

  if (!clienteId) return { pedidos: [], carregando: false, erro: null };
  if (!resultado || resultado.clienteId !== clienteId)
    return { pedidos: [], carregando: true, erro: null };
  return { pedidos: resultado.pedidos, carregando: false, erro: resultado.erro };
}
