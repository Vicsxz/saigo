import { Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import { Catalogo } from './pages/Catalogo';
import { Home } from './pages/Home';
import { NaoEncontrada } from './pages/NaoEncontrada';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="loja" element={<Catalogo />} />
        <Route path="*" element={<NaoEncontrada />} />
      </Route>
    </Routes>
  );
}
