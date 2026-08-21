/**
 * Icones em traco, 1.75px, cantos arredondados — o mesmo peso visual
 * da tipografia. Todos partem de um grid de 24px.
 *
 * Sem biblioteca de icones de proposito: sao poucos, e uma dependencia
 * a menos para o professor instalar.
 */

export type NomeIcone =
  | 'compras'
  | 'fornecedores'
  | 'segmentos'
  | 'relatorios'
  | 'identidade'
  | 'sair'
  | 'mais'
  | 'busca'
  | 'editar'
  | 'lixeira'
  | 'esquerda'
  | 'direita'
  | 'filtro';

const CAMINHOS: Record<NomeIcone, string> = {
  compras: 'M4 4h11l1 3H4zM4 7v13h13V7M8 11h5M8 15h5M19 4l1.5 0M20 4v6',
  fornecedores: 'M3 7h10v9H3zM13 10h4l3 3v3h-7zM7.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3M17.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3',
  segmentos: 'M4 4h7l9 9-7 7-9-9zM8 8h.01',
  relatorios: 'M4 20V9M10 20V4M16 20v-7M22 20H2',
  identidade: 'M12 3a9 9 0 1 0 0 18c1 0 1.7-.8 1.7-1.7 0-2 2-1.3 3.3-2.3 1.5-1.1 2-2.5 2-4 0-5-3.4-10-7-10M8 10h.01M12 8h.01M16 11h.01',
  sair: 'M9 20H5V4h4M16 16l4-4-4-4M20 12H10',
  mais: 'M12 5v14M5 12h14',
  busca: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M20 20l-4-4',
  editar: 'M16 3.5a2.1 2.1 0 0 1 3 3L8 17.5l-4 1 1-4z',
  lixeira: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
  esquerda: 'M15 5l-7 7 7 7',
  direita: 'M9 5l7 7-7 7',
  filtro: 'M3 5h18l-7 8v6l-4 2v-8z',
};

type IconeProps = {
  nome: NomeIcone;
  tamanho?: number;
};

export function Icone({ nome, tamanho = 20 }: IconeProps) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <path d={CAMINHOS[nome]} />
    </svg>
  );
}
