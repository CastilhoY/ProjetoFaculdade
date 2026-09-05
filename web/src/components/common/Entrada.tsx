/**
 * <input> da identidade. Aceita todas as props nativas.
 *
 * Valor em dinheiro: use `className="entrada--dinheiro"` e passe o texto
 * por `mascararValorBR` (utils/formato) — o usuario digita em pt-BR.
 */

import type { InputHTMLAttributes } from 'react';

type EntradaProps = InputHTMLAttributes<HTMLInputElement> & { erro?: boolean };

export function Entrada({ erro = false, className = '', ...resto }: EntradaProps) {
  return <input className={['entrada', erro ? 'entrada--erro' : '', className].filter(Boolean).join(' ')} {...resto} />;
}
