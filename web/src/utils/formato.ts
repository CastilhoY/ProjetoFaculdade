/**
 * Formatacao e leitura de valores em pt-BR.
 *
 * Regra do projeto (CONTEXT.md 4.8): o usuario SEMPRE digita no formato
 * brasileiro — "1.234,56", com virgula decimal. A conversao para numero
 * com ponto acontece aqui, na borda, antes de falar com a API.
 * A API sempre recebe e devolve numero com ponto.
 */

const formatadorBRL = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const formatadorNumero = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * 1234.5 -> "R$ 1.234,50"
 *
 * Aceita string porque colunas `numeric` do TypeORM voltam como string
 * no JavaScript (CONTEXT.md, secao 3) — nunca confie que ja e number.
 */
export function formatarBRL(valor: number | string): string {
  const n = typeof valor === 'string' ? Number(valor) : valor;
  if (!Number.isFinite(n)) return formatadorBRL.format(0);
  return formatadorBRL.format(n);
}

/** 1234.5 -> "1.234,50" (sem o simbolo, para tabelas densas) */
export function formatarNumero(valor: number | string): string {
  const n = typeof valor === 'string' ? Number(valor) : valor;
  if (!Number.isFinite(n)) return formatadorNumero.format(0);
  return formatadorNumero.format(n);
}

/**
 * "1.234,56" -> 1234.56 | "" -> null
 *
 * Tira tudo que nao for digito, virgula ou sinal; o ponto e sempre
 * separador de milhar em pt-BR, entao ele simplesmente some.
 */
export function lerValorBR(texto: string): number | null {
  const limpo = texto.replace(/[^\d,-]/g, '').replace(',', '.');
  if (limpo === '' || limpo === '-') return null;
  const n = Number(limpo);
  return Number.isFinite(n) ? n : null;
}

/**
 * Mascara progressiva enquanto o usuario digita: "123456" -> "1.234,56".
 * Trabalha em centavos, entao nunca perde o alinhamento decimal.
 */
export function mascararValorBR(texto: string): string {
  const digitos = texto.replace(/\D/g, '');
  if (digitos === '') return '';
  const centavos = Number(digitos);
  return formatadorNumero.format(centavos / 100);
}

/**
 * "2026-05-14" -> "14/05/2026"
 *
 * Fatia a string em vez de usar `new Date()`: data_compra e um DATE puro,
 * sem hora e sem fuso (CONTEXT.md, secao 3, decisao 2). Passar por Date
 * traria UTC para a conversa e a compra do dia 1o viraria dia 30.
 */
export function formatarData(iso: string): string {
  const [ano, mes, dia] = iso.split('-');
  if (!ano || !mes || !dia) return iso;
  return `${dia}/${mes}/${ano}`;
}

/** Data de hoje como "YYYY-MM-DD" no fuso local — util para `max` do input date. */
export function hojeISO(): string {
  const agora = new Date();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return `${agora.getFullYear()}-${mes}-${dia}`;
}

/** "Distribuidora Sao Jorge" -> "DS" (para o avatar) */
export function iniciais(nome: string): string {
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}
