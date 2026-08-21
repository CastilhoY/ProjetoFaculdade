/**
 * Dados falsos, so para a identidade visual ter o que mostrar.
 *
 * ATENCAO: nada aqui vira producao. Quando a API estiver de pe,
 * estes arrays saem e entram chamadas em src/services/.
 *
 * Os TIPOS do dominio nao moram aqui: vem de `@padaria/shared`, que e o
 * contrato unico entre /api e /web (CONTEXT.md, secao 5). Assim, quando a
 * API existir, trocar o mock por `fetch` nao muda uma linha das telas.
 */

import type {
  CompraListada,
  FiltroNota,
  Fornecedor,
  ItemRelatorio,
  ResumoRelatorio,
  Segmento,
} from '@padaria/shared';

/**
 * A compra do mock e a listada pela API menos os ids das chaves
 * estrangeiras — o prototipo cruza pelo nome, o sistema real cruza por id.
 */
export type CompraMock = Omit<
  CompraListada,
  'fornecedorId' | 'segmentoId' | 'usuarioId' | 'observacao'
>;

export const fornecedores: Fornecedor[] = [
  { id: 'f1', nome: 'Distribuidora Sao Jorge', documento: '12.345.678/0001-90', telefone: '(11) 3344-5566', email: null, ativo: true },
  { id: 'f2', nome: 'Moinho Aurora Farinhas', documento: '23.456.789/0001-11', telefone: '(11) 3222-8890', email: null, ativo: true },
  { id: 'f3', nome: 'Laticinios Vale Verde', documento: '34.567.890/0001-22', telefone: '(19) 3555-1020', email: null, ativo: true },
  { id: 'f4', nome: 'Embalagens Pacotto', documento: '45.678.901/0001-33', telefone: '(11) 4002-8922', email: null, ativo: true },
  { id: 'f5', nome: 'Hortifruti do Zeca', documento: '123.456.789-00', telefone: '(11) 98877-6655', email: null, ativo: true },
  { id: 'f6', nome: 'Bebidas Rio Claro', documento: '56.789.012/0001-44', telefone: '(19) 3661-7788', email: null, ativo: true },
  { id: 'f7', nome: 'Higiene & Cia Limpeza', documento: '67.890.123/0001-55', telefone: '(11) 3777-2211', email: null, ativo: true },
  { id: 'f8', nome: 'Frios Bom Sabor', documento: '78.901.234/0001-66', telefone: '(11) 3899-0044', email: null, ativo: false },
];

export const segmentos: Segmento[] = [
  { id: 's1', nome: 'Mercearia', ativo: true },
  { id: 's2', nome: 'Embalagem', ativo: true },
  { id: 's3', nome: 'Laticinios', ativo: true },
  { id: 's4', nome: 'Hortifruti', ativo: true },
  { id: 's5', nome: 'Bebidas', ativo: true },
  { id: 's6', nome: 'Limpeza', ativo: true },
];

export const compras: CompraMock[] = [
  { id: 'c01', fornecedor: 'Moinho Aurora Farinhas', segmento: 'Mercearia', valor: 4820.0, dataCompra: '2026-08-19', comNota: true, numeroNota: '018342', lancadoPor: 'Ana' },
  { id: 'c02', fornecedor: 'Hortifruti do Zeca', segmento: 'Hortifruti', valor: 386.5, dataCompra: '2026-08-19', comNota: false, numeroNota: null, lancadoPor: 'Ana' },
  { id: 'c03', fornecedor: 'Laticinios Vale Verde', segmento: 'Laticinios', valor: 2145.9, dataCompra: '2026-08-18', comNota: true, numeroNota: '204471', lancadoPor: 'Carlos' },
  { id: 'c04', fornecedor: 'Embalagens Pacotto', segmento: 'Embalagem', valor: 1290.0, dataCompra: '2026-08-17', comNota: true, numeroNota: '009120', lancadoPor: 'Ana' },
  { id: 'c05', fornecedor: 'Distribuidora Sao Jorge', segmento: 'Mercearia', valor: 3675.4, dataCompra: '2026-08-15', comNota: true, numeroNota: '551209', lancadoPor: 'Carlos' },
  { id: 'c06', fornecedor: 'Hortifruti do Zeca', segmento: 'Hortifruti', valor: 512.3, dataCompra: '2026-08-14', comNota: false, numeroNota: null, lancadoPor: 'Ana' },
  { id: 'c07', fornecedor: 'Bebidas Rio Claro', segmento: 'Bebidas', valor: 1830.0, dataCompra: '2026-08-13', comNota: true, numeroNota: '772311', lancadoPor: 'Ana' },
  { id: 'c08', fornecedor: 'Higiene & Cia Limpeza', segmento: 'Limpeza', valor: 640.75, dataCompra: '2026-08-12', comNota: false, numeroNota: null, lancadoPor: 'Carlos' },
  { id: 'c09', fornecedor: 'Moinho Aurora Farinhas', segmento: 'Mercearia', valor: 4990.0, dataCompra: '2026-08-08', comNota: true, numeroNota: '018201', lancadoPor: 'Ana' },
  { id: 'c10', fornecedor: 'Distribuidora Sao Jorge', segmento: 'Embalagem', valor: 980.2, dataCompra: '2026-08-06', comNota: false, numeroNota: null, lancadoPor: 'Carlos' },
  { id: 'c11', fornecedor: 'Laticinios Vale Verde', segmento: 'Laticinios', valor: 1877.6, dataCompra: '2026-08-04', comNota: true, numeroNota: '204103', lancadoPor: 'Ana' },
  { id: 'c12', fornecedor: 'Hortifruti do Zeca', segmento: 'Hortifruti', valor: 445.0, dataCompra: '2026-08-02', comNota: false, numeroNota: null, lancadoPor: 'Ana' },
];

/**
 * Imita a resposta de GET /relatorios/compras (CONTEXT.md, secao 6).
 * Na aplicacao real esta soma acontece no banco, via SUM() — nunca em JS.
 */

function passaNoFiltro(compra: CompraMock, filtro: FiltroNota): boolean {
  if (filtro === 'com') return compra.comNota;
  if (filtro === 'sem') return !compra.comNota;
  return true;
}

function agrupar(chave: (c: CompraMock) => string, filtro: FiltroNota = 'todas'): ItemRelatorio[] {
  const mapa = new Map<string, ItemRelatorio>();

  for (const compra of compras.filter((c) => passaNoFiltro(c, filtro))) {
    const nome = chave(compra);
    const atual = mapa.get(nome) ?? {
      id: nome,
      nome,
      total: 0,
      totalComNota: 0,
      totalSemNota: 0,
      quantidadeCompras: 0,
      percentualDoTotal: 0,
    };

    atual.total += compra.valor;
    atual.quantidadeCompras += 1;
    if (compra.comNota) atual.totalComNota += compra.valor;
    else atual.totalSemNota += compra.valor;

    mapa.set(nome, atual);
  }

  const itens = [...mapa.values()];
  const totalGeral = itens.reduce((soma, i) => soma + i.total, 0);

  for (const item of itens) {
    item.percentualDoTotal = totalGeral > 0 ? (item.total / totalGeral) * 100 : 0;
  }

  return itens.sort((a, b) => b.total - a.total);
}

/** Equivale a GET /relatorios/compras?agruparPor=...&comNota=... */
export function montarRelatorio(
  agruparPor: 'fornecedor' | 'segmento',
  filtro: FiltroNota = 'todas',
): { itens: ItemRelatorio[]; resumo: ResumoRelatorio } {
  const itens = agrupar(agruparPor === 'fornecedor' ? (c) => c.fornecedor : (c) => c.segmento, filtro);
  const usadas = compras.filter((c) => passaNoFiltro(c, filtro));

  return {
    itens,
    resumo: {
      total: usadas.reduce((s, c) => s + c.valor, 0),
      totalComNota: usadas.filter((c) => c.comNota).reduce((s, c) => s + c.valor, 0),
      totalSemNota: usadas.filter((c) => !c.comNota).reduce((s, c) => s + c.valor, 0),
      quantidadeCompras: usadas.length,
    },
  };
}

export const resumo = montarRelatorio('fornecedor').resumo;
