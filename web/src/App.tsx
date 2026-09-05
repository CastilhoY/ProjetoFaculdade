/**
 * Raiz da aplicacao.
 *
 * Navegacao por estado, de proposito: nao ha react-router instalado e
 * as telas de dados ainda sao prototipo. Quando elas forem ligadas na
 * API, trocar por <BrowserRouter> e rotas de verdade — o login vira
 * guard de rota nesse dia.
 *
 * O acesso ja e real: quem manda no que aparece e o `usuario`, que so
 * existe depois que a API confirmou o token.
 */

import { useEffect, useState } from 'react';
import type { Usuario } from '@padaria/shared';
import { Layout } from './components/Layout';
import type { Rota } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { ComprasPage } from './pages/ComprasPage';
import { RelatoriosPage } from './pages/RelatoriosPage';
import { FornecedoresPage, SegmentosPage } from './pages/CadastrosPage';
import { IdentidadePage } from './pages/IdentidadePage';
import { recuperarSessao, sair } from './services/auth';

export default function App() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [rota, setRota] = useState<Rota>('compras');
  // Enquanto o token guardado nao foi conferido, nao da para saber se a
  // tela certa e o login ou a aplicacao. Mostrar o login antes da
  // resposta faria a tela piscar para quem ja estava logado.
  const [conferindoSessao, setConferindoSessao] = useState(true);

  useEffect(() => {
    void recuperarSessao().then((encontrado) => {
      setUsuario(encontrado);
      setConferindoSessao(false);
    });
  }, []);

  function aoSair() {
    sair();
    setUsuario(null);
    setRota('compras');
  }

  if (conferindoSessao) {
    return <div className="carregando-inicial">Carregando...</div>;
  }

  if (!usuario) {
    return <LoginPage aoEntrar={setUsuario} />;
  }

  return (
    <Layout rota={rota} aoNavegar={setRota} aoSair={aoSair} usuario={usuario}>
      {rota === 'compras' ? <ComprasPage /> : null}
      {rota === 'relatorios' ? <RelatoriosPage /> : null}
      {rota === 'fornecedores' ? <FornecedoresPage /> : null}
      {rota === 'segmentos' ? <SegmentosPage /> : null}
      {rota === 'identidade' ? <IdentidadePage /> : null}
    </Layout>
  );
}
