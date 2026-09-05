/**
 * Alternador de duas ou tres opcoes — o filtro com/sem nota e o caso
 * de uso principal (CONTEXT.md 4.4).
 *
 * Preferido a um <select> quando as opcoes sao poucas: uma escolha,
 * um clique, e as tres ficam visiveis ao mesmo tempo.
 */

export function Opcoes<T extends string>({
  valor,
  opcoes,
  aoMudar,
}: {
  valor: T;
  opcoes: { valor: T; rotulo: string }[];
  aoMudar: (v: T) => void;
}) {
  return (
    <div className="opcoes" role="group">
      {opcoes.map((o) => (
        <button
          key={o.valor}
          type="button"
          className={o.valor === valor ? 'opcoes__item opcoes__item--ativo' : 'opcoes__item'}
          aria-pressed={o.valor === valor}
          onClick={() => aoMudar(o.valor)}
        >
          {o.rotulo}
        </button>
      ))}
    </div>
  );
}
