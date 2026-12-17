import { useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router';
import { Botao } from '../../components/Botao';
import { CampoTexto } from '../../components/CampoTexto';
import { useAutenticacao } from '../../hooks/useAutenticacao';
import type { Papel } from '../../types';
import {
  temErros,
  validarLogin,
  type DadosLogin,
  type ErrosFormulario,
} from '../../utils/validacao';
import estilos from './Formulario.module.css';

interface Props {
  papel: Papel;
}

export function FormEntrar({ papel }: Props) {
  const { entrar } = useAutenticacao();
  const { state } = useLocation();
  const [dados, setDados] = useState<DadosLogin>({ email: '', senha: '' });
  const [erros, setErros] = useState<ErrosFormulario<keyof DadosLogin>>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const ehLojista = papel === 'lojista';

  function alterar(campo: keyof DadosLogin, valor: string) {
    setDados((atual) => ({ ...atual, [campo]: valor }));
    setErros((atual) => ({ ...atual, [campo]: undefined })); // apaga o erro enquanto a pessoa corrige
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault(); // impede o navegador de recarregar a página
    const novosErros = validarLogin(dados);
    setErros(novosErros);
    setErroGeral(null);
    if (temErros(novosErros)) return;

    setEnviando(true);
    try {
      await entrar(dados.email, dados.senha, papel);
      // Deu certo: a TelaAcesso percebe o usuário logado e redireciona.
    } catch (erro) {
      setErroGeral(erro instanceof Error ? erro.message : 'Não foi possível entrar.');
      setEnviando(false);
    }
  }

  return (
    <form className={estilos.form} onSubmit={enviar} noValidate>
      <Link to="/" className={estilos.voltar}>
        ← Voltar à loja
      </Link>

      <div className={estilos.cabecalho}>
        <h1 className={estilos.titulo}>{ehLojista ? 'Acesso do lojista' : 'Entrar'}</h1>
        <p className={estilos.subtitulo}>
          {ehLojista
            ? 'Área restrita da Saigo.'
            : 'Acesse sua conta para finalizar compras e acompanhar pedidos.'}
        </p>
      </div>

      {erroGeral && (
        <p className={estilos.erroGeral} role="alert">
          {erroGeral}
        </p>
      )}

      <div className={estilos.campos}>
        <CampoTexto
          rotulo="E-mail"
          type="email"
          autoComplete="email"
          value={dados.email}
          onChange={(e) => alterar('email', e.target.value)}
          erro={erros.email}
        />
        <CampoTexto
          rotulo="Senha"
          type="password"
          autoComplete="current-password"
          value={dados.senha}
          onChange={(e) => alterar('senha', e.target.value)}
          erro={erros.senha}
        />
      </div>

      <Botao type="submit" largo disabled={enviando}>
        {enviando ? 'Entrando…' : 'Entrar'}
      </Botao>

      {ehLojista ? (
        <p className={estilos.alternar}>
          É cliente?
          <Link to="/entrar">Entrar como cliente</Link>
        </p>
      ) : (
        <>
          <p className={estilos.alternar}>
            Ainda não tem conta?
            <Link to="/cadastrar" state={state}>
              Criar conta
            </Link>
          </p>
          <p className={estilos.alternar}>
            É lojista?
            <Link to="/lojista/entrar">Acesso do lojista</Link>
          </p>
        </>
      )}
    </form>
  );
}
