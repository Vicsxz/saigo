import { useEffect, useMemo, useState, type ReactNode } from 'react';
import * as servico from '../services/autenticacao';
import type { Usuario } from '../types';
import { AutenticacaoContexto, type ValorAutenticacao } from './autenticacaoContexto';

export function AutenticacaoProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [carregando, setCarregando] = useState(true);

  // Ao abrir o site, pergunta se já existe alguém logado.
  useEffect(() => {
    let cancelado = false;

    servico
      .buscarUsuarioAtual()
      .then((atual) => {
        if (!cancelado) setUsuario(atual);
      })
      .finally(() => {
        if (!cancelado) setCarregando(false);
      });

    return () => {
      cancelado = true;
    };
  }, []);

  const valor = useMemo<ValorAutenticacao>(
    () => ({
      usuario,
      carregando,
      entrar: async (email, senha, papel) => {
        const logado = await servico.entrar(email, senha, papel);
        setUsuario(logado);
        return logado;
      },
      cadastrar: async (dados) => {
        const novo = await servico.cadastrar(dados);
        setUsuario(novo);
        return novo;
      },
      salvarEndereco: async (endereco) => {
        if (!usuario) throw new Error('Nenhum usuário logado.');
        const atualizado = await servico.salvarEndereco(usuario.id, endereco);
        setUsuario(atualizado);
        return atualizado;
      },
      atualizarPerfil: async (alteracoes) => {
        if (!usuario) throw new Error('Nenhum usuário logado.');
        const atualizado = await servico.atualizarPerfil(usuario.id, alteracoes);
        setUsuario(atualizado);
        return atualizado;
      },
      sair: async () => {
        await servico.sair();
        setUsuario(null);
      },
    }),
    [usuario, carregando],
  );

  return <AutenticacaoContexto value={valor}>{children}</AutenticacaoContexto>;
}
