/**
 * Biblioteca de componentes base da identidade visual.
 *
 * Regra: telas nao escrevem CSS. Se uma tela precisa de um estilo novo,
 * ele vira um componente aqui ou uma classe em styles/app.css.
 */

import type {
  ButtonHTMLAttributes,
  CSSProperties,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
} from 'react';
import { Icone } from './Icone';
import type { NomeIcone } from './Icone';

/* ---------------------------------------------------------------- BOTAO */

type BotaoProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: 'primario' | 'secundario' | 'fantasma' | 'perigo';
  icone?: NomeIcone;
  bloco?: boolean;
  pequeno?: boolean;
};

export function Botao({
  variante = 'primario',
  icone,
  bloco = false,
  pequeno = false,
  children,
  className = '',
  ...resto
}: BotaoProps) {
  const classes = [
    'btn',
    `btn--${variante}`,
    bloco ? 'btn--bloco' : '',
    pequeno ? 'btn--pequeno' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button className={classes} {...resto}>
      {icone ? <Icone nome={icone} tamanho={pequeno ? 15 : 17} /> : null}
      {children}
    </button>
  );
}

/* ----------------------------------------------------------------- CARD */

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

/* ------------------------------------------------------------ INDICADOR */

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

/* ------------------------------------------------------------ FORMULARIO */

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

type EntradaProps = InputHTMLAttributes<HTMLInputElement> & { erro?: boolean };

export function Entrada({ erro = false, className = '', ...resto }: EntradaProps) {
  return <input className={['entrada', erro ? 'entrada--erro' : '', className].filter(Boolean).join(' ')} {...resto} />;
}

type SeletorProps = SelectHTMLAttributes<HTMLSelectElement> & { erro?: boolean };

export function Seletor({ erro = false, className = '', children, ...resto }: SeletorProps) {
  return (
    <select className={['entrada', erro ? 'entrada--erro' : '', className].filter(Boolean).join(' ')} {...resto}>
      {children}
    </select>
  );
}

/** Alternador de duas ou tres opcoes — usado no filtro com/sem nota. */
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

/* ----------------------------------------------------------------- SELO */

export function Selo({
  tom = 'neutro',
  children,
}: {
  tom?: 'sucesso' | 'aviso' | 'alerta' | 'neutro' | 'marca';
  children: ReactNode;
}) {
  return <span className={`selo selo--${tom}`}>{children}</span>;
}

/** Selo padrao de nota fiscal — aparece igual em toda a aplicacao. */
export function SeloNota({ comNota, numero }: { comNota: boolean; numero?: string | null }) {
  return comNota ? (
    <Selo tom="sucesso">{numero ? `NF ${numero}` : 'Com nota'}</Selo>
  ) : (
    <Selo tom="aviso">Sem nota</Selo>
  );
}

/* ----------------------------------------------------------- ESTADO VAZIO */

export function Vazio({ titulo, descricao }: { titulo: string; descricao?: string }) {
  return (
    <div className="vazio">
      <Icone nome="busca" tamanho={28} />
      <strong>{titulo}</strong>
      {descricao ? <span style={{ fontSize: 'var(--texto-sm)', maxWidth: '46ch' }}>{descricao}</span> : null}
    </div>
  );
}
