/**
 * Simbolo da marca.
 *
 * Um pao com tres cortes na crosta dentro de um quadrado arredondado.
 * Foi desenhado para continuar legivel a 16px (favicon) — por isso
 * poucas formas, traco grosso e nenhum detalhe fino.
 *
 * O nome do sistema ainda nao foi definido pelo grupo. Quando for,
 * basta passar `nome` no <Marca /> logo abaixo.
 */

type LogoProps = {
  tamanho?: number;
  /** Cor do quadrado de fundo. */
  fundo?: string;
  /** Cor do desenho do pao. */
  traco?: string;
};

export function Logo({
  tamanho = 36,
  fundo = 'var(--cor-primaria)',
  traco = 'var(--cor-texto-invertido)',
}: LogoProps) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 40 40"
      fill="none"
      role="img"
      aria-label="Sistema de controle de compras"
      style={{ flexShrink: 0 }}
    >
      <rect width="40" height="40" rx="11" fill={fundo} />
      {/* corpo do pao */}
      <path
        d="M8.5 27.5c0-7.2 5.2-13 11.5-13s11.5 5.8 11.5 13z"
        fill={traco}
        opacity="0.95"
      />
      {/* cortes na crosta */}
      <g stroke={fundo} strokeWidth="2" strokeLinecap="round">
        <path d="M14 25.5 17 20.8" />
        <path d="M19 25.5 22 20.8" />
        <path d="M24 25.5 26.6 21.4" />
      </g>
      {/* base / tabua */}
      <rect x="7" y="29" width="26" height="2.6" rx="1.3" fill={traco} opacity="0.55" />
    </svg>
  );
}

type MarcaProps = {
  /** Nome do sistema. Ainda indefinido — deixe vazio para mostrar o placeholder. */
  nome?: string;
  descricao?: string;
  tamanho?: number;
  /** Cor do texto (a sidebar e escura, o login claro). */
  corTexto?: string;
  corDescricao?: string;
};

export function Marca({
  nome,
  descricao = 'Controle de compras',
  tamanho = 36,
  corTexto = 'var(--cor-texto)',
  corDescricao = 'var(--cor-texto-suave)',
}: MarcaProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--esp-3)' }}>
      <Logo tamanho={tamanho} />
      <div>
        <div
          className="sidebar__nome"
          style={{ color: corTexto, fontStyle: nome ? 'normal' : 'italic', opacity: nome ? 1 : 0.7 }}
        >
          {nome ?? '[nome do sistema]'}
        </div>
        <div className="sidebar__sub" style={{ color: corDescricao }}>
          {descricao}
        </div>
      </div>
    </div>
  );
}
