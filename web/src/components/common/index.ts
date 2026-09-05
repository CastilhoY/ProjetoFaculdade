/**
 * Componentes reutilizaveis da identidade visual.
 *
 * REGRA: antes de escrever um botao, input, select, card ou badge novo,
 * procure aqui. Se ja existe, use. Se falta uma variacao, adicione uma
 * prop ao componente existente — nao crie um paralelo.
 *
 * O que entra nesta pasta: componente usado por mais de uma tela.
 * O que NAO entra: peca da casca (Layout, Logo, Icone, um nivel acima)
 * e componente exclusivo de uma pagina (fica no arquivo da pagina).
 *
 * As telas importam sempre pelo barril:
 *   import { Botao, Campo, Entrada } from '../components/common';
 */

export { Botao } from './Botao';
export { Card, CardCabecalho, CardCorpo } from './Card';
export { Campo } from './Campo';
export { Entrada } from './Entrada';
export { Indicador } from './Indicador';
export { Opcoes } from './Opcoes';
export { Selo, SeloNota } from './Selo';
export { Seletor } from './Seletor';
export { Vazio } from './Vazio';
