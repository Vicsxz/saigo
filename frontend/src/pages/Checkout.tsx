import { useState, type FormEvent, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { Botao } from '../components/Botao';
import { BotaoLink } from '../components/BotaoLink';
import { CampoTexto } from '../components/CampoTexto';
import { useAutenticacao } from '../hooks/useAutenticacao';
import { useCarrinho } from '../hooks/useCarrinho';
import { useProdutosDaSacola } from '../hooks/useProdutosDaSacola';
import { ErroEstoque, criarPedido } from '../services/pedidos';
import type { Endereco } from '../types';
import {
  enderecoVazio,
  somenteDigitos,
  validarEndereco,
  type ErrosEndereco,
  type ProblemaEstoque,
} from '../utils/checkout';
import { formatarPreco } from '../utils/formatarPreco';
import { montarLinhas, somarSubtotal } from '../utils/sacola';
import { descreverProblema, formatarCep } from '../utils/textosPedido';
import estilos from './Checkout.module.css';

export function Checkout() {
  const { usuario, salvarEndereco } = useAutenticacao();
  const { itens, remover, alterarQuantidade, esvaziar, abrir } = useCarrinho();
  const { produtos, carregando, erro } = useProdutosDaSacola(itens.map((i) => i.produtoId));
  const navigate = useNavigate();

  const [endereco, setEndereco] = useState<Endereco>(
    () => usuario?.endereco ?? { ...enderecoVazio, destinatario: usuario?.nome ?? '' },
  );
  const [salvar, setSalvar] = useState(true);
  const [erros, setErros] = useState<ErrosEndereco>({});
  const [problemas, setProblemas] = useState<ProblemaEstoque[]>([]);
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  // A RotaProtegida garante que existe um cliente; o "if" é só para o TypeScript.
  if (!usuario) return null;
  const clienteId = usuario.id;

  if (itens.length === 0) {
    return (
      <section>
        <h1 className={estilos.titulo}>Finalizar compra</h1>
        <div className={estilos.vazia}>
          <p>Sua sacola está vazia.</p>
          <BotaoLink to="/loja">Ver coleção</BotaoLink>
        </div>
      </section>
    );
  }

  const linhas = montarLinhas(itens, produtos);
  const nomes = new Map(produtos.map((p) => [p.id, p.nome]));

  function alterar(campo: keyof Endereco, valor: string) {
    setEndereco((atual) => ({ ...atual, [campo]: valor }));
    setErros((atual) => ({ ...atual, [campo]: '' }));
  }

  /** Corrige a sacola com um clique: remove o item ou ajusta para o que ainda existe. */
  function resolver(problema: ProblemaEstoque) {
    if (problema.motivo === 'insuficiente') {
      alterarQuantidade(
        problema.produtoId,
        problema.tamanho,
        problema.disponivel,
        problema.disponivel,
      );
    } else {
      remover(problema.produtoId, problema.tamanho);
    }
    setProblemas((atual) => atual.filter((p) => p !== problema));
  }

  async function confirmar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (enviando) return;

    setProblemas([]);
    setErroGeral(null);

    const errosEncontrados = validarEndereco(endereco);
    setErros(errosEncontrados);
    if (Object.keys(errosEncontrados).length > 0) {
      setErroGeral('Confira os campos destacados.');
      return;
    }

    setEnviando(true);
    try {
      const pedido = await criarPedido(clienteId, itens, endereco);
      if (salvar) {
        try {
          await salvarEndereco(pedido.endereco);
        } catch {
          // O pedido já foi criado: não conseguir salvar o endereço não é motivo para falhar.
        }
      }
      esvaziar();
      navigate(`/pedido/${pedido.id}`, { replace: true });
    } catch (e) {
      if (e instanceof ErroEstoque) {
        setProblemas(e.problemas);
      } else {
        setErroGeral(e instanceof Error ? e.message : 'Não foi possível concluir o pedido.');
      }
      setEnviando(false);
    }
  }

  let corpoResumo: ReactNode;
  if (carregando) {
    corpoResumo = <p className={estilos.aviso}>Carregando…</p>;
  } else if (erro) {
    corpoResumo = <p className={estilos.erro}>{erro}</p>;
  } else {
    const subtotal = somarSubtotal(linhas);
    corpoResumo = (
      <>
        <ul className={estilos.lista}>
          {linhas.map(({ item, produto, subtotalCentavos }) => (
            <li key={`${item.produtoId}-${item.tamanho}`} className={estilos.item}>
              <div className={estilos.miniatura}>
                {produto.fotos[0] && <img src={produto.fotos[0]} alt="" />}
              </div>
              <div className={estilos.detalhes}>
                <span className={estilos.nome}>{produto.nome}</span>
                <span className={estilos.meta}>
                  Tamanho {item.tamanho} · Qtd {item.quantidade}
                </span>
              </div>
              <span className={estilos.valor}>{formatarPreco(subtotalCentavos)}</span>
            </li>
          ))}
        </ul>

        <dl className={estilos.totais}>
          <div>
            <dt>Subtotal</dt>
            <dd>{formatarPreco(subtotal)}</dd>
          </div>
          <div>
            <dt>Frete</dt>
            <dd>Grátis</dd>
          </div>
          <div className={estilos.total}>
            <dt>Total</dt>
            <dd>{formatarPreco(subtotal)}</dd>
          </div>
        </dl>
      </>
    );
  }

  return (
    <section>
      <h1 className={estilos.titulo}>Finalizar compra</h1>

      <form className={estilos.layout} onSubmit={confirmar} noValidate>
        <aside className={estilos.resumo} aria-label="Resumo do pedido">
          <h2 className={estilos.subtitulo}>Resumo</h2>
          {corpoResumo}
          <button type="button" className={estilos.textoBotao} onClick={abrir}>
            Editar sacola
          </button>
        </aside>

        <fieldset className={estilos.endereco}>
          <legend className={estilos.subtitulo}>Endereço de entrega</legend>

          <div className={estilos.campos}>
            <CampoTexto
              rotulo="Destinatário"
              autoComplete="name"
              value={endereco.destinatario}
              onChange={(e) => alterar('destinatario', e.target.value)}
              erro={erros.destinatario}
            />
            <CampoTexto
              rotulo="CEP"
              autoComplete="postal-code"
              inputMode="numeric"
              maxLength={9}
              value={formatarCep(endereco.cep)}
              onChange={(e) => alterar('cep', somenteDigitos(e.target.value).slice(0, 8))}
              erro={erros.cep}
            />
            <CampoTexto
              rotulo="Rua"
              autoComplete="address-line1"
              value={endereco.rua}
              onChange={(e) => alterar('rua', e.target.value)}
              erro={erros.rua}
            />
            <div className={estilos.linha}>
              <CampoTexto
                rotulo="Número"
                value={endereco.numero}
                onChange={(e) => alterar('numero', e.target.value)}
                erro={erros.numero}
              />
              <CampoTexto
                rotulo="Complemento (opcional)"
                autoComplete="address-line2"
                value={endereco.complemento}
                onChange={(e) => alterar('complemento', e.target.value)}
                erro={erros.complemento}
              />
            </div>
            <CampoTexto
              rotulo="Bairro"
              value={endereco.bairro}
              onChange={(e) => alterar('bairro', e.target.value)}
              erro={erros.bairro}
            />
            <div className={`${estilos.linha} ${estilos.linhaUf}`}>
              <CampoTexto
                rotulo="Cidade"
                autoComplete="address-level2"
                value={endereco.cidade}
                onChange={(e) => alterar('cidade', e.target.value)}
                erro={erros.cidade}
              />
              <CampoTexto
                rotulo="UF"
                autoComplete="address-level1"
                maxLength={2}
                value={endereco.uf}
                onChange={(e) => alterar('uf', e.target.value.toUpperCase())}
                erro={erros.uf}
              />
            </div>

            <label className={estilos.opcao}>
              <input
                type="checkbox"
                checked={salvar}
                onChange={(e) => setSalvar(e.target.checked)}
              />
              Salvar este endereço na minha conta
            </label>
          </div>
        </fieldset>

        <div className={estilos.confirmar}>
          {erroGeral && (
            <p className={estilos.erroGeral} role="alert">
              {erroGeral}
            </p>
          )}

          {problemas.length > 0 && (
            <div className={estilos.problemas} role="alert">
              <p>Alguns itens mudaram e o pedido não foi criado:</p>
              <ul>
                {problemas.map((problema) => (
                  <li key={`${problema.produtoId}-${problema.tamanho}`}>
                    <span>
                      {descreverProblema(
                        problema,
                        nomes.get(problema.produtoId) ?? 'Produto indisponível',
                      )}
                    </span>
                    <button
                      type="button"
                      className={estilos.textoBotao}
                      onClick={() => resolver(problema)}
                    >
                      {problema.motivo === 'insuficiente'
                        ? `Ajustar para ${problema.disponivel}`
                        : 'Remover da sacola'}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Botao type="submit" largo disabled={enviando}>
            {enviando ? 'Confirmando…' : 'Confirmar pedido'}
          </Botao>
          <p className={estilos.nota}>Pagamento simulado: nenhum valor é cobrado.</p>
        </div>
      </form>
    </section>
  );
}
