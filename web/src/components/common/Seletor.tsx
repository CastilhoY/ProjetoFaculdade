/**
 * <select> da identidade — mesma classe visual da Entrada, para os dois
 * ficarem alinhados quando aparecem lado a lado no formulario.
 */

import type { SelectHTMLAttributes } from 'react';

type SeletorProps = SelectHTMLAttributes<HTMLSelectElement> & { erro?: boolean };

export function Seletor({ erro = false, className = '', children, ...resto }: SeletorProps) {
  return (
    <select className={['entrada', erro ? 'entrada--erro' : '', className].filter(Boolean).join(' ')} {...resto}>
      {children}
    </select>
  );
}
