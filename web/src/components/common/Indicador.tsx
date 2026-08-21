/**
 * Numero grande com rotulo e nota de apoio (KPI).
 *
 * A cor entra por variavel CSS (`--indicador-cor`) e nao por classe:
 * a serie de graficos e definida em tokens.css, entao a tela so
 * repassa o token, sem saber o valor.
 */

import type { CSSProperties } from 'react';

export function Indicador({
  rotulo,
  valor,
  nota,
  cor,
}: {
  rotulo: string;
  valor: string;
  nota?: string;
  cor?: string;
}) {
  return (
    <div className="indicador" style={cor ? ({ '--indicador-cor': cor } as CSSProperties) : undefined}>
      <div className="indicador__rotulo">{rotulo}</div>
      <div className="indicador__valor">{valor}</div>
      {nota ? <div className="indicador__nota">{nota}</div> : null}
    </div>
  );
}
