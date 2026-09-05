/**
 * Moldura de um campo de formulario: rotulo, controle e mensagem.
 *
 * E um <label>, entao clicar no rotulo foca o controle de graca.
 * O erro tem prioridade sobre a dica — nao mostra os dois.
 */

import type { ReactNode } from 'react';

export function Campo({
  rotulo,
  dica,
  erro,
  children,
}: {
  rotulo: string;
  dica?: string;
  erro?: string;
  children: ReactNode;
}) {
  return (
    <label className="campo">
      <span className="campo__rotulo">{rotulo}</span>
      {children}
      {erro ? <span className="campo__erro">{erro}</span> : dica ? <span className="campo__dica">{dica}</span> : null}
    </label>
  );
}
