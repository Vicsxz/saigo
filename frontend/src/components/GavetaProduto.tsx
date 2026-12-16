import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import {
  arquivarProduto,
  atualizarProduto,
  criarProduto,
  restaurarProduto,
} from '../services/produtos';
import type { Produto } from '../types';
import { CATEGORIAS, ehCategoria } from '../utils/categorias';
import {
  formDoProduto,
  formVazio,
  produtoDeForm,
  validarProduto,
  type ErrosProduto,
  type FormProduto,
} from '../utils/produtoForm';
import { temErros } from '../utils/validacao';
import { Botao } from './Botao';
import { CampoTexto } from './CampoTexto';
import campo from './CampoTexto.module.css';
import estilos from './GavetaProduto.module.css';
import { IconeFechar } from './icones/IconeFechar';

interface Props {
  aberta: boolean;
  /** null = criar uma peça nova. */
  produto: Produto | null;
  onFechar: () => void;
  /** Avisa a tela que os dados mudaram, para ela buscar de novo. */
  onSalvo: () => void;
}

export function GavetaProduto({ aberta, produto, onFechar, onSalvo }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (aberta && !dialogo.open) dialogo.showModal();
    if (!aberta && dialogo.open) dialogo.close();
  }, [aberta]);

  // Sem "clicar fora para fechar": um clique sem querer apagaria o que foi digitado.
  // O Esc continua fechando, porque é do próprio <dialog>.
  return (
    <dialog
      ref={ref}
      className={estilos.gaveta}
      aria-label={produto ? 'Editar peça' : 'Nova peça'}
      onClose={onFechar}
    >
      {aberta && (
        <FormularioProduto
          key={produto?.id ?? 'nova'}
          produto={produto}
          onFechar={onFechar}
          onSalvo={onSalvo}
        />
      )}
    </dialog>
  );
}

interface FormularioProps {
  produto: Produto | null;
  onFechar: () => void;
  onSalvo: () => void;
}

function FormularioProduto({ produto, onFechar, onSalvo }: FormularioProps) {
  const idBase = useId();
  const [form, setForm] = useState<FormProduto>(() =>
    produto ? formDoProduto(produto) : formVazio(),
  );
  const [erros, setErros] = useState<ErrosProduto>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  function limpar(chave: keyof ErrosProduto) {
    setErros((atual) => ({ ...atual, [chave]: undefined }));
  }

  function alterar<C extends keyof FormProduto>(chave: C, valor: FormProduto[C]) {
    setForm((atual) => ({ ...atual, [chave]: valor }));
  }

  // ---------- Fotos ----------

  function alterarFoto(indice: number, valor: string) {
    setForm((atual) => ({
      ...atual,
      fotos: atual.fotos.map((f, i) => (i === indice ? valor : f)),
    }));
    limpar('fotos');
  }

  function adicionarFoto() {
    setForm((atual) => ({ ...atual, fotos: [...atual.fotos, ''] }));
  }

  function removerFoto(indice: number) {
    setForm((atual) => ({ ...atual, fotos: atual.fotos.filter((_, i) => i !== indice) }));
  }

  // ---------- Estoque ----------

  function alterarLinha(indice: number, parte: 'tamanho' | 'quantidade', valor: string) {
    setForm((atual) => ({
      ...atual,
      estoque: atual.estoque.map((l, i) => (i === indice ? { ...l, [parte]: valor } : l)),
    }));
    limpar('estoque');
  }

  function adicionarLinha() {
    setForm((atual) => ({
      ...atual,
      estoque: [...atual.estoque, { tamanho: '', quantidade: '1' }],
    }));
  }

  function removerLinha(indice: number) {
    setForm((atual) => ({ ...atual, estoque: atual.estoque.filter((_, i) => i !== indice) }));
  }

  // ---------- Enviar ----------

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (enviando) return;

    const errosEncontrados = validarProduto(form);
    setErros(errosEncontrados);
    if (temErros(errosEncontrados)) {
      setErroGeral('Confira os campos destacados.');
      return;
    }

    setErroGeral(null);
    setEnviando(true);
    try {
      const dados = produtoDeForm(form);
      if (produto) await atualizarProduto(produto.id, dados);
      else await criarProduto(dados);
      onSalvo();
      onFechar();
    } catch {
      setErroGeral('Não foi possível salvar. Tente de novo.');
      setEnviando(false);
    }
  }

  async function alternarArquivo() {
    if (!produto || enviando) return;
    setErroGeral(null);
    setEnviando(true);
    try {
      if (produto.arquivado) await restaurarProduto(produto.id);
      else await arquivarProduto(produto.id);
      onSalvo();
      onFechar();
    } catch {
      setErroGeral('Não foi possível concluir. Tente de novo.');
      setEnviando(false);
    }
  }

  const idDescricao = `${idBase}-descricao`;
  const idCategoria = `${idBase}-categoria`;

  return (
    <form className={estilos.painel} onSubmit={salvar} noValidate>
      <header className={estilos.topo}>
        <h2 className={estilos.titulo}>{produto ? 'Editar peça' : 'Nova peça'}</h2>
        <button type="button" className={estilos.fechar} onClick={onFechar} aria-label="Fechar">
          <IconeFechar />
        </button>
      </header>

      <div className={estilos.corpo}>
        <CampoTexto
          rotulo="Nome"
          value={form.nome}
          onChange={(e) => {
            alterar('nome', e.target.value);
            limpar('nome');
          }}
          erro={erros.nome}
        />

        <div className={campo.campo}>
          <label htmlFor={idDescricao} className={campo.rotulo}>
            Descrição
          </label>
          <textarea
            id={idDescricao}
            rows={3}
            className={`${campo.entrada} ${estilos.areaTexto}`}
            value={form.descricao}
            onChange={(e) => alterar('descricao', e.target.value)}
          />
        </div>

        <div className={estilos.duas}>
          <CampoTexto
            rotulo="Preço (R$)"
            inputMode="decimal"
            placeholder="349,90"
            value={form.preco}
            onChange={(e) => {
              alterar('preco', e.target.value);
              limpar('preco');
            }}
            erro={erros.preco}
          />

          <div className={campo.campo}>
            <label htmlFor={idCategoria} className={campo.rotulo}>
              Categoria
            </label>
            <select
              id={idCategoria}
              className={`${campo.entrada} ${estilos.selecao}`}
              value={form.categoria}
              onChange={(e) => {
                const valor = e.target.value;
                if (ehCategoria(valor)) alterar('categoria', valor);
              }}
            >
              {CATEGORIAS.map((c) => (
                <option key={c.valor} value={c.valor}>
                  {c.rotulo}
                </option>
              ))}
            </select>
          </div>
        </div>

        <fieldset className={estilos.grupo}>
          <legend className={campo.rotulo}>Fotos (links)</legend>
          {form.fotos.map((foto, i) => (
            <div key={i} className={estilos.linhaFoto}>
              <CampoTexto
                rotulo={`Foto ${i + 1}`}
                type="url"
                placeholder="https://…"
                value={foto}
                onChange={(e) => alterarFoto(i, e.target.value)}
              />
              <button type="button" className={estilos.textoBotao} onClick={() => removerFoto(i)}>
                Remover
              </button>
            </div>
          ))}
          {erros.fotos && <p className={campo.erro}>{erros.fotos}</p>}
          <button type="button" className={estilos.textoBotao} onClick={adicionarFoto}>
            + Adicionar foto
          </button>
        </fieldset>

        <fieldset className={estilos.grupo}>
          <legend className={campo.rotulo}>Estoque por tamanho</legend>
          {form.estoque.map((linha, i) => (
            <div key={i} className={estilos.linhaEstoque}>
              <CampoTexto
                rotulo="Tamanho"
                placeholder="P, 38, Único…"
                value={linha.tamanho}
                onChange={(e) => alterarLinha(i, 'tamanho', e.target.value)}
              />
              <CampoTexto
                rotulo="Qtd"
                type="number"
                min={0}
                inputMode="numeric"
                value={linha.quantidade}
                onChange={(e) => alterarLinha(i, 'quantidade', e.target.value)}
              />
              <button
                type="button"
                className={estilos.textoBotao}
                onClick={() => removerLinha(i)}
                disabled={form.estoque.length === 1}
              >
                Remover
              </button>
            </div>
          ))}
          {erros.estoque && <p className={campo.erro}>{erros.estoque}</p>}
          <button type="button" className={estilos.textoBotao} onClick={adicionarLinha}>
            + Adicionar tamanho
          </button>
        </fieldset>
      </div>

      <footer className={estilos.rodape}>
        {erroGeral && (
          <p className={estilos.erroGeral} role="alert">
            {erroGeral}
          </p>
        )}
        <Botao type="submit" largo disabled={enviando}>
          {enviando ? 'Salvando…' : produto ? 'Salvar alterações' : 'Criar peça'}
        </Botao>
        {produto && (
          <button
            type="button"
            className={`${estilos.textoBotao} ${estilos.centralizado}`}
            onClick={alternarArquivo}
            disabled={enviando}
          >
            {produto.arquivado ? 'Restaurar peça na loja' : 'Arquivar peça'}
          </button>
        )}
      </footer>
    </form>
  );
}
