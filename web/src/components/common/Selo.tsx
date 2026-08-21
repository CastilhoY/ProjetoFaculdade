/**
 * Badge de status.
 *
 * `SeloNota` e o caso mais importante: com nota = verde, sem nota =
 * ambar. Essa dupla de cores tem que ser identica em toda a aplicacao
 * (CONTEXT.md 4.4), entao nenhuma tela remonta esse selo a mao.
 */

import type { ReactNode } from 'react';

export function Selo({
  tom = 'neutro',
  children,
}: {
  tom?: 'sucesso' | 'aviso' | 'alerta' | 'neutro' | 'marca';
  children: ReactNode;
}) {
  return <span className={`selo selo--${tom}`}>{children}</span>;
}

export function SeloNota({ comNota, numero }: { comNota: boolean; numero?: string | null }) {
  return comNota ? (
    <Selo tom="sucesso">{numero ? `NF ${numero}` : 'Com nota'}</Selo>
  ) : (
    <Selo tom="aviso">Sem nota</Selo>
  );
}
