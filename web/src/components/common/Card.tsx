/**
 * Card: o container padrao de secao. Toda tela e feita de cards.
 *
 * `CardCorpo liso` tira o padding — usado quando o conteudo e uma
 * tabela, que ja tem o proprio respiro nas celulas.
 */

import type { ReactNode } from 'react';

export function Card({ children }: { children: ReactNode }) {
  return <section className="card">{children}</section>;
}

export function CardCabecalho({ titulo, acao }: { titulo: string; acao?: ReactNode }) {
  return (
    <header className="card__cabecalho">
      <h2 className="card__titulo">{titulo}</h2>
      {acao}
    </header>
  );
}

export function CardCorpo({ children, liso = false }: { children: ReactNode; liso?: boolean }) {
  return <div className={liso ? 'card__corpo card__corpo--liso' : 'card__corpo'}>{children}</div>;
}
