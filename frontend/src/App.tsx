import { Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import { CarrinhoProvider } from './contexts/CarrinhoProvider';
import { Catalogo } from './pages/Catalogo';
import { Home } from './pages/Home';
import { NaoEncontrada } from './pages/NaoEncontrada';
import { PaginaProduto } from './pages/Produto';

export default function App() {
  return (
    <CarrinhoProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="loja" element={<Catalogo />} />
          <Route path="produto/:id" element={<PaginaProduto />} />
          <Route path="*" element={<NaoEncontrada />} />
        </Route>
      </Routes>
    </CarrinhoProvider>
  );
}
