import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type MouseEvent,
} from 'react';
import { useNavigate } from 'react-router';
import { useAutenticacao } from '../hooks/useAutenticacao';
import { reduzirImagem } from '../utils/imagem';
import { formatarCep } from '../utils/textosPedido';
import { Avatar } from './Avatar';
import { Botao } from './Botao';
import { BotaoLink } from './BotaoLink';
import { CampoTexto } from './CampoTexto';
import estilos from './GavetaPerfil.module.css';
import { IconeFechar } from './icones/IconeFechar';

interface Props {
  aberta: boolean;
  onFechar: () => void;
}

export function GavetaPerfil({ aberta, onFechar }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (aberta && !dialogo.open) dialogo.showModal();
    if (!aberta && dialogo.open) dialogo.close();
  }, [aberta]);

  function clicarFora(evento: MouseEvent<HTMLDialogElement>) {
    if (evento.target === evento.currentTarget) onFechar();
  }

  return (
    <dialog
      ref={ref}
      className={estilos.gaveta}
      aria-label="Perfil"
      onClose={onFechar}
      onClick={clicarFora}
    >
      {aberta && <ConteudoPerfil onFechar={onFechar} />}
    </dialog>
  );
}

function ConteudoPerfil({ onFechar }: { onFechar: () => void }) {
  const { usuario, atualizarPerfil, sair } = useAutenticacao();
  const navigate = useNavigate();
  const entradaArquivo = useRef<HTMLInputElement>(null);
  const [nome, setNome] = useState(usuario?.nome ?? '');
  const [erro, setErro] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);

  if (!usuario) return null;

  const mudouNome = nome.trim() !== usuario.nome;
  const { endereco } = usuario;

  async function executar(acao: () => Promise<unknown>) {
    setErro(null);
    setOcupado(true);
    try {
      await acao();
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível concluir.');
    } finally {
      setOcupado(false);
    }
  }

  async function escolherFoto(evento: ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0];
    evento.target.value = ''; // permite escolher o mesmo arquivo outra vez
    if (!arquivo) return;
    await executar(async () => {
      const foto = await reduzirImagem(arquivo);
      await atualizarPerfil({ foto });
    });
  }

  async function salvarNome(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (ocupado) return;
    if (nome.trim().length < 2) {
      setErro('Informe seu nome.');
      return;
    }
    await executar(() => atualizarPerfil({ nome }));
  }

  async function sairDaConta() {
    await sair();
    onFechar();
    navigate('/');
  }

  return (
    <div className={estilos.painel}>
      <header className={estilos.topo}>
        <h2 className={estilos.titulo}>Meu perfil</h2>
        <button type="button" className={estilos.fechar} onClick={onFechar} aria-label="Fechar">
          <IconeFechar />
        </button>
      </header>

      <div className={estilos.corpo}>
        <div className={estilos.foto}>
          <Avatar usuario={usuario} tamanho={96} />
          <div className={estilos.fotoAcoes}>
            <button
              type="button"
              className={estilos.textoBotao}
              onClick={() => entradaArquivo.current?.click()}
              disabled={ocupado}
            >
              {usuario.foto ? 'Trocar foto' : 'Escolher foto'}
            </button>
            {usuario.foto && (
              <button
                type="button"
                className={estilos.textoBotao}
                onClick={() => executar(() => atualizarPerfil({ foto: null }))}
                disabled={ocupado}
              >
                Remover foto
              </button>
            )}
            <input
              ref={entradaArquivo}
              type="file"
              accept="image/*"
              hidden
              onChange={escolherFoto}
            />
          </div>
        </div>

        <form className={estilos.formNome} onSubmit={salvarNome} noValidate>
          <CampoTexto
            rotulo="Nome"
            autoComplete="name"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />
          {mudouNome && (
            <Botao type="submit" disabled={ocupado}>
              Salvar nome
            </Botao>
          )}
        </form>

        {erro && (
          <p className={estilos.erro} role="alert">
            {erro}
          </p>
        )}

        <dl className={estilos.dados}>
          <div>
            <dt>E-mail</dt>
            <dd>{usuario.email}</dd>
          </div>
          <div>
            <dt>Tipo de conta</dt>
            <dd>{usuario.papel === 'lojista' ? 'Lojista' : 'Cliente'}</dd>
          </div>
          <div>
            <dt>Conta criada em</dt>
            <dd>{new Date(usuario.criadoEm).toLocaleDateString('pt-BR')}</dd>
          </div>
        </dl>

        {usuario.papel === 'cliente' && endereco && (
          <section>
            <h3 className={estilos.secao}>Endereço salvo</h3>
            <address className={estilos.endereco}>
              {endereco.destinatario}
              <br />
              {endereco.rua}, {endereco.numero}
              {endereco.complemento && ` — ${endereco.complemento}`}
              <br />
              {endereco.bairro} · {endereco.cidade}/{endereco.uf}
              <br />
              CEP {formatarCep(endereco.cep)}
            </address>
          </section>
        )}
      </div>

      <footer className={estilos.rodape}>
        {usuario.papel === 'cliente' && (
          <BotaoLink to="/conta" largo onClick={onFechar}>
            Meus pedidos
          </BotaoLink>
        )}
        <button
          type="button"
          className={`${estilos.textoBotao} ${estilos.centralizado}`}
          onClick={sairDaConta}
        >
          Sair da conta
        </button>
      </footer>
    </div>
  );
}
