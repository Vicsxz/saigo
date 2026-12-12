import { BotaoLink } from '../components/BotaoLink';

export function NaoEncontrada() {
  return (
    <section>
      <h1>Página não encontrada</h1>
      <p>Esta peça pode ter saído do archive.</p>
      <BotaoLink to="/loja">Voltar para a loja</BotaoLink>
    </section>
  );
}
