import { Link, Navigate, Outlet, useLocation } from 'react-router';
import { useAutenticacao } from '../../hooks/useAutenticacao';
import estilos from './TelaAcesso.module.css';

/**
 * Moldura das telas de entrar e cadastrar: metade imagem, metade formulário.
 * Ela continua montada quando a rota troca entre /entrar e /cadastrar,
 * por isso a imagem consegue deslizar de um lado para o outro.
 */
export function TelaAcesso() {
  const { pathname, state } = useLocation();
  const { usuario } = useAutenticacao();

  // Quem já está logado sai daqui: volta para onde queria ir ou para a página do seu papel.
  if (usuario) {
    const de = (state as { de?: string } | null)?.de;
    const inicio = usuario.papel === 'lojista' ? '/lojista/painel' : '/conta';
    return <Navigate to={de ?? inicio} replace />;
  }

  const ehCadastro = pathname === '/cadastrar';

  return (
    <div className={ehCadastro ? `${estilos.tela} ${estilos.cadastro}` : estilos.tela}>
      <div className={estilos.imagem}>
        <Link to="/" className={estilos.logo}>
          saigo
        </Link>
        <p className={estilos.frase}>
          Peças que <em>já viveram.</em>
        </p>
      </div>

      <div className={estilos.painel}>
        <div key={pathname} className={estilos.conteudo}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
