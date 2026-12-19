import { Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import { RotaProtegida } from './components/RotaProtegida';
import { AutenticacaoProvider } from './contexts/AutenticacaoProvider';
import { CarrinhoProvider } from './contexts/CarrinhoProvider';
import { FormCadastro } from './pages/acesso/FormCadastro';
import { FormEntrar } from './pages/acesso/FormEntrar';
import { TelaAcesso } from './pages/acesso/TelaAcesso';
import { Catalogo } from './pages/Catalogo';
import { Checkout } from './pages/Checkout';
import { Conta } from './pages/Conta';
import { Home } from './pages/Home';
import { NaoEncontrada } from './pages/NaoEncontrada';
import { PainelLojista } from './pages/PainelLojista';
import { PedidoConfirmado } from './pages/PedidoConfirmado';
import { PedidosLojista } from './pages/PedidosLojista';
import { PaginaProduto } from './pages/Produto';

export default function App() {
  return (
    <AutenticacaoProvider>
      <CarrinhoProvider>
        <Routes>
          {/* Loja: com faixa vinho, navbar e sacola */}
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="loja" element={<Catalogo />} />
            <Route path="produto/:id" element={<PaginaProduto />} />
            <Route
              path="checkout"
              element={
                <RotaProtegida papel="cliente">
                  <Checkout />
                </RotaProtegida>
              }
            />
            <Route
              path="pedido/:id"
              element={
                <RotaProtegida papel="cliente">
                  <PedidoConfirmado />
                </RotaProtegida>
              }
            />
            <Route
              path="conta"
              element={
                <RotaProtegida papel="cliente">
                  <Conta />
                </RotaProtegida>
              }
            />
            <Route
              path="lojista/painel"
              element={
                <RotaProtegida papel="lojista">
                  <PainelLojista />
                </RotaProtegida>
              }
            />
            <Route
              path="lojista/pedidos"
              element={
                <RotaProtegida papel="lojista">
                  <PedidosLojista />
                </RotaProtegida>
              }
            />
            <Route path="*" element={<NaoEncontrada />} />
          </Route>

          {/* Acesso: tela dividida, sem navbar */}
          <Route element={<TelaAcesso />}>
            <Route path="entrar" element={<FormEntrar papel="cliente" />} />
            <Route path="cadastrar" element={<FormCadastro />} />
            <Route path="lojista/entrar" element={<FormEntrar papel="lojista" />} />
          </Route>
        </Routes>
      </CarrinhoProvider>
    </AutenticacaoProvider>
  );
}
