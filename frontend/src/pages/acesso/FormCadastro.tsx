import { useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router';
import { Botao } from '../../components/Botao';
import { CampoTexto } from '../../components/CampoTexto';
import { useAutenticacao } from '../../hooks/useAutenticacao';
import {
  temErros,
  validarCadastro,
  type DadosCadastro,
  type ErrosFormulario,
} from '../../utils/validacao';
import estilos from './Formulario.module.css';

const VAZIO: DadosCadastro = { nome: '', email: '', senha: '', confirmacao: '' };

export function FormCadastro() {
  const { cadastrar } = useAutenticacao();
  const { state } = useLocation();
  const [dados, setDados] = useState<DadosCadastro>(VAZIO);
  const [erros, setErros] = useState<ErrosFormulario<keyof DadosCadastro>>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  function alterar(campo: keyof DadosCadastro, valor: string) {
    setDados((atual) => ({ ...atual, [campo]: valor }));
    setErros((atual) => ({ ...atual, [campo]: undefined }));
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const novosErros = validarCadastro(dados);
    setErros(novosErros);
    setErroGeral(null);
    if (temErros(novosErros)) return;

    setEnviando(true);
    try {
      await cadastrar({ nome: dados.nome, email: dados.email, senha: dados.senha });
    } catch (erro) {
      setErroGeral(erro instanceof Error ? erro.message : 'Não foi possível criar a conta.');
      setEnviando(false);
    }
  }

  return (
    <form className={estilos.form} onSubmit={enviar} noValidate>
      <Link to="/" className={estilos.voltar}>
        ← Voltar à loja
      </Link>

      <div className={estilos.cabecalho}>
        <h1 className={estilos.titulo}>Criar conta</h1>
        <p className={estilos.subtitulo}>Para comprar e acompanhar seus pedidos.</p>
      </div>

      {erroGeral && (
        <p className={estilos.erroGeral} role="alert">
          {erroGeral}
        </p>
      )}

      <div className={estilos.campos}>
        <CampoTexto
          rotulo="Nome"
          autoComplete="name"
          value={dados.nome}
          onChange={(e) => alterar('nome', e.target.value)}
          erro={erros.nome}
        />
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
          autoComplete="new-password"
          value={dados.senha}
          onChange={(e) => alterar('senha', e.target.value)}
          erro={erros.senha}
        />
        <CampoTexto
          rotulo="Confirme a senha"
          type="password"
          autoComplete="new-password"
          value={dados.confirmacao}
          onChange={(e) => alterar('confirmacao', e.target.value)}
          erro={erros.confirmacao}
        />
      </div>

      <Botao type="submit" largo disabled={enviando}>
        {enviando ? 'Criando conta…' : 'Criar conta'}
      </Botao>

      <p className={estilos.alternar}>
        Já tem conta?
        <Link to="/entrar" state={state}>
          Entrar
        </Link>
      </p>
    </form>
  );
}
