/**
 * Raiz da aplicacao.
 *
 * Navegacao por estado, de proposito: nao ha react-router instalado e
 * este e um prototipo de identidade visual. Quando as telas forem
 * ligadas na API, trocar por <BrowserRouter> e rotas de verdade.
 */

import { useState } from 'react';
import { Layout } from './components/Layout';
import type { Rota } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { ComprasPage } from './pages/ComprasPage';
import { RelatoriosPage } from './pages/RelatoriosPage';
import { FornecedoresPage, SegmentosPage } from './pages/CadastrosPage';
import { IdentidadePage } from './pages/IdentidadePage';

const USUARIO = { nome: 'Ana Ribeiro', email: 'ana@padaria.com' };

export default function App() {
  const [autenticado, setAutenticado] = useState(false);
  const [rota, setRota] = useState<Rota>('compras');

  if (!autenticado) {
    return <LoginPage aoEntrar={() => setAutenticado(true)} />;
  }

  return (
    <Layout rota={rota} aoNavegar={setRota} aoSair={() => setAutenticado(false)} usuario={USUARIO}>
      {rota === 'compras' ? <ComprasPage /> : null}
      {rota === 'relatorios' ? <RelatoriosPage /> : null}
      {rota === 'fornecedores' ? <FornecedoresPage /> : null}
      {rota === 'segmentos' ? <SegmentosPage /> : null}
      {rota === 'identidade' ? <IdentidadePage /> : null}
    </Layout>
  );
}
