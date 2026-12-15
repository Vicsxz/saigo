import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAutenticacao } from '../hooks/useAutenticacao';
import { usePedidos } from '../hooks/usePedidos';
import { formatarPreco } from '../utils/formatarPreco';
import { codigoPedido, formatarCep, rotuloStatus } from '../utils/textosPedido';
import estilos from './Conta.module.css';

export function Conta() {
  const { usuario, sair } = useAutenticacao();
  const { pedidos, carregando, erro } = usePedidos(usuario?.id);
  const navigate = useNavigate();

  // A RotaProtegida garante que existe usuário; o "if" é só para o TypeScript.
  if (!usuario) return null;

  const primeiroNome = usuario.nome.split(' ')[0];
  const { endereco } = usuario;

  async function sairDaConta() {
    await sair();
    navigate('/');
  }

  let listaPedidos: ReactNode;
  if (carregando) {
    listaPedidos = <p className={estilos.vazio}>Carregando…</p>;
  } else if (erro) {
    listaPedidos = <p className={estilos.erro}>{erro}</p>;
  } else if (pedidos.length === 0) {
    listaPedidos = (
      <p className={estilos.vazio}>
        Você ainda não fez nenhum pedido. <Link to="/loja">Ver coleção</Link>
      </p>
    );
  } else {
    listaPedidos = (
      <ul className={estilos.pedidos}>
        {pedidos.map((pedido) => {
          const unidades = pedido.itens.reduce((soma, item) => soma + item.quantidade, 0);
          return (
            <li key={pedido.id}>
              <Link to={`/pedido/${pedido.id}`} className={estilos.pedido}>
                <span className={estilos.codigo}>#{codigoPedido(pedido.id)}</span>
                <span className={estilos.meta}>
                  {new Date(pedido.criadoEm).toLocaleDateString('pt-BR')} · {unidades}{' '}
                  {unidades === 1 ? 'item' : 'itens'}
                </span>
                <span className={estilos.status}>{rotuloStatus(pedido.status)}</span>
                <span className={estilos.total}>{formatarPreco(pedido.totalCentavos)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <section>
      <header className={estilos.topo}>
        <h1 className={estilos.titulo}>Olá, {primeiroNome}</h1>
        <button type="button" className={estilos.sair} onClick={sairDaConta}>
          Sair
        </button>
      </header>

      <p className={estilos.dados}>{usuario.email}</p>

      <h2 className={estilos.secao}>Meus pedidos</h2>
      {listaPedidos}

      {endereco && (
        <>
          <h2 className={`${estilos.secao} ${estilos.secaoEndereco}`}>Endereço salvo</h2>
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
        </>
      )}
    </section>
  );
}
