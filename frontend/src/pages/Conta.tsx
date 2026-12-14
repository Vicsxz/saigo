import { useNavigate } from 'react-router';
import { useAutenticacao } from '../hooks/useAutenticacao';
import estilos from './Conta.module.css';

export function Conta() {
  const { usuario, sair } = useAutenticacao();
  const navigate = useNavigate();

  // A RotaProtegida garante que existe usuário; o "if" é só para o TypeScript.
  if (!usuario) return null;

  const primeiroNome = usuario.nome.split(' ')[0];

  async function sairDaConta() {
    await sair();
    navigate('/');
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
      <p className={estilos.vazio}>Seus pedidos vão aparecer aqui.</p>
    </section>
  );
}
