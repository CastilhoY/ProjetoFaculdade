/**
 * Botao unico da aplicacao.
 *
 * Toda acao clicavel passa por aqui. Se aparecer uma necessidade nova,
 * ela vira uma prop deste componente — nunca um botao paralelo.
 */

import type { ButtonHTMLAttributes } from 'react';
import { Icone } from '../Icone';
import type { NomeIcone } from '../Icone';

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
