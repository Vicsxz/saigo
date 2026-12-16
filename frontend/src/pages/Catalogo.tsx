import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { CardProduto } from '../components/CardProduto';
import { GavetaProduto } from '../components/GavetaProduto';
import { useAutenticacao } from '../hooks/useAutenticacao';
import { useProdutos } from '../hooks/useProdutos';
import type { Produto } from '../types';
import { ehCategoria, rotuloCategoria } from '../utils/categorias';
import estilos from './Catalogo.module.css';

export function Catalogo() {
  const [params] = useSearchParams();
  const { usuario } = useAutenticacao();
  const ehLojista = usuario?.papel === 'lojista';
  const valor = params.get('categoria');
  const categoria = ehCategoria(valor) ? valor : undefined;
  const { produtos, carregando, erro, recarregar } = useProdutos(categoria, ehLojista);

  // null = gaveta fechada; 'nova' = criando uma peça; Produto = editando essa peça.
  const [editando, setEditando] = useState<Produto | 'nova' | null>(null);

  const titulo = categoria ? rotuloCategoria(categoria) : 'Tudo';
  const pronto = !carregando && !erro;

  return (
    <section>
      <header className={estilos.topo}>
        <h1 className={estilos.titulo}>{titulo}</h1>
        <div className={estilos.infoTopo}>
          {pronto && (
            <span className={estilos.contagem}>
              {produtos.length} {produtos.length === 1 ? 'peça' : 'peças'}
            </span>
          )}
          {ehLojista && (
            <button
              type="button"
              className={estilos.textoBotao}
              onClick={() => setEditando('nova')}
            >
              Nova peça
            </button>
          )}
        </div>
      </header>

      {carregando && <p className={estilos.aviso}>Carregando…</p>}
      {erro && <p className={estilos.erro}>{erro}</p>}
      {pronto && produtos.length === 0 && (
        <p className={estilos.aviso}>Nenhuma peça nesta categoria.</p>
      )}

      {pronto && produtos.length > 0 && (
        <ul className={estilos.grade}>
          {produtos.map((produto) => (
            <li key={produto.id}>
              <CardProduto produto={produto} />
              {ehLojista && (
                <button
                  type="button"
                  className={`${estilos.textoBotao} ${estilos.editar}`}
                  onClick={() => setEditando(produto)}
                >
                  Editar
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {ehLojista && (
        <GavetaProduto
          aberta={editando !== null}
          produto={editando === 'nova' ? null : editando}
          onFechar={() => setEditando(null)}
          onSalvo={recarregar}
        />
      )}
    </section>
  );
}
