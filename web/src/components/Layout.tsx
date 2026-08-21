/**
 * Casca da aplicacao: sidebar escura fixa + barra de topo + conteudo.
 *
 * A sidebar e o unico lugar escuro do sistema. Isso e proposital: da
 * peso e ancora a marca sem obrigar a interface inteira a ter tema
 * escuro (o grupo optou por so tema claro).
 */

import type { ReactNode } from 'react';
import { Logo } from './Logo';
import { Icone } from './Icone';
import type { NomeIcone } from './Icone';
import { iniciais } from '../utils/formato';

export type Rota = 'compras' | 'fornecedores' | 'segmentos' | 'relatorios' | 'identidade';

const ITENS: { rota: Rota; rotulo: string; icone: NomeIcone; grupo: string }[] = [
  { rota: 'compras', rotulo: 'Compras', icone: 'compras', grupo: 'Movimento' },
  { rota: 'relatorios', rotulo: 'Relatorios', icone: 'relatorios', grupo: 'Movimento' },
  { rota: 'fornecedores', rotulo: 'Fornecedores', icone: 'fornecedores', grupo: 'Cadastros' },
  { rota: 'segmentos', rotulo: 'Segmentos', icone: 'segmentos', grupo: 'Cadastros' },
  { rota: 'identidade', rotulo: 'Identidade visual', icone: 'identidade', grupo: 'Projeto' },
];

const TITULOS: Record<Rota, string> = {
  compras: 'Compras',
  relatorios: 'Relatorios',
  fornecedores: 'Fornecedores',
  segmentos: 'Segmentos',
  identidade: 'Identidade visual',
};

type LayoutProps = {
  rota: Rota;
  aoNavegar: (r: Rota) => void;
  aoSair: () => void;
  usuario: { nome: string; email: string };
  children: ReactNode;
};

export function Layout({ rota, aoNavegar, aoSair, usuario, children }: LayoutProps) {
  const grupos = [...new Set(ITENS.map((i) => i.grupo))];

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="sidebar__marca">
          <Logo tamanho={34} />
          <div>
            {/* O nome do sistema ainda nao foi decidido pelo grupo. */}
            <div className="sidebar__nome" style={{ fontStyle: 'italic', opacity: 0.75 }}>
              [nome do sistema]
            </div>
            <div className="sidebar__sub">Controle de compras</div>
          </div>
        </div>

        <nav className="nav">
          {grupos.map((grupo) => (
            <div key={grupo}>
              <div className="nav__grupo">{grupo}</div>
              {ITENS.filter((i) => i.grupo === grupo).map((item) => (
                <button
                  key={item.rota}
                  type="button"
                  className={item.rota === rota ? 'nav__item nav__item--ativo' : 'nav__item'}
                  aria-current={item.rota === rota ? 'page' : undefined}
                  onClick={() => aoNavegar(item.rota)}
                >
                  <Icone nome={item.icone} />
                  {item.rotulo}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar__rodape">
          <div className="avatar">{iniciais(usuario.nome)}</div>
          <div style={{ minWidth: 0 }}>
            <div className="sidebar__usuario">{usuario.nome}</div>
            <div className="sidebar__email">{usuario.email}</div>
          </div>
        </div>
      </aside>

      <div className="conteudo">
        <header className="topo">
          <h1 className="topo__titulo">{TITULOS[rota]}</h1>
          <button type="button" className="btn btn--fantasma btn--pequeno" onClick={aoSair}>
            <Icone nome="sair" tamanho={15} />
            Sair
          </button>
        </header>
        <main className="pagina">{children}</main>
      </div>
    </div>
  );
}
