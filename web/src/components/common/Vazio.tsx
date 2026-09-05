/**
 * Estado vazio de lista. Uma tabela sem linhas nunca fica so vazia:
 * diz o que aconteceu e, quando faz sentido, o que fazer a seguir.
 */

import { Icone } from '../Icone';

export function Vazio({ titulo, descricao }: { titulo: string; descricao?: string }) {
  return (
    <div className="vazio">
      <Icone nome="busca" tamanho={28} />
      <strong>{titulo}</strong>
      {descricao ? <span style={{ fontSize: 'var(--texto-sm)', maxWidth: '46ch' }}>{descricao}</span> : null}
    </div>
  );
}
