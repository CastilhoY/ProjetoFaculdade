/**
 * Tipos do dominio, compartilhados entre /api e /web.
 *
 * Aqui mora o CONTRATO: o formato que a API devolve e o front consome.
 * Os nomes e os tipos seguem as entities (CONTEXT.md, secao 3) e as
 * respostas descritas nas secoes 6 e 7 — se um dos lados mudar, muda aqui
 * e o TypeScript acusa o outro lado.
 *
 * Regra: nada de tipo de dominio duplicado dentro de /web ou de /api.
 * Os schemas Zod (passo 5) entram neste mesmo pacote e passarao a inferir
 * boa parte destes tipos.
 */

/** Colunas `numeric` do TypeORM voltam como string no JavaScript (CONTEXT.md 3). */
export type Dinheiro = number;

/** Data pura, sem hora e sem fuso: "YYYY-MM-DD" (CONTEXT.md 3, decisao 2). */
export type DataISO = string;

export type Fornecedor = {
  id: string;
  nome: string;
  documento: string | null;
  telefone: string | null;
  email: string | null;
  ativo: boolean;
};

export type Segmento = {
  id: string;
  nome: string;
  ativo: boolean;
};

/** Usuario como sai da API — `senhaHash` NUNCA e serializado (CONTEXT.md 9). */
export type Usuario = {
  id: string;
  nome: string;
  email: string;
  ativo: boolean;
};

export type Compra = {
  id: string;
  fornecedorId: string;
  segmentoId: string;
  usuarioId: string;
  valor: Dinheiro;
  dataCompra: DataISO;
  comNota: boolean;
  numeroNota: string | null;
  observacao: string | null;
};

/**
 * Compra como a listagem devolve: com os nomes ja resolvidos, para a
 * tabela nao precisar cruzar ids no cliente (GET /compras, CONTEXT.md 7).
 */
export type CompraListada = Compra & {
  fornecedor: string;
  segmento: string;
  lancadoPor: string;
};

/* ------------------------------------------------------------ RELATORIOS */

export type AgruparPor = 'fornecedor' | 'segmento';

/** Filtro de nota na interface. Na query da API vira `comNota=true|false|ausente`. */
export type FiltroNota = 'todas' | 'com' | 'sem';

export type ItemRelatorio = {
  id: string;
  nome: string;
  total: Dinheiro;
  totalComNota: Dinheiro;
  totalSemNota: Dinheiro;
  quantidadeCompras: number;
  percentualDoTotal: number;
};

export type ResumoRelatorio = {
  total: Dinheiro;
  totalComNota: Dinheiro;
  totalSemNota: Dinheiro;
  quantidadeCompras: number;
};

/** Resposta de GET /relatorios/compras (CONTEXT.md, secao 6). */
export type RelatorioCompras = {
  periodo: { inicio: DataISO; fim: DataISO };
  itens: ItemRelatorio[];
  resumo: ResumoRelatorio;
};

/* --------------------------------------------------------------- AUTH */

/** Resposta de POST /auth/registrar e POST /auth/login. */
export type RespostaAutenticacao = {
  usuario: Usuario;
  token: string;
};
