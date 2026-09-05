/**
 * Cliente HTTP da aplicacao.
 *
 * Uma funcao so, `requisitar`, por onde passa toda chamada a API. Ela
 * resolve tres coisas que senao se repetiriam em cada tela: a base da
 * URL, o header de autenticacao, e a traducao do erro que a API devolve
 * numa mensagem que da para mostrar ao usuario.
 *
 * Sem axios: o `fetch` nativo faz o que precisamos e e uma dependencia
 * a menos para o professor instalar (CLAUDE.md 2.5).
 */

/** Sobrescrever em web/.env quando a API nao estiver no localhost. */
const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

/**
 * Erro vindo da API, ja com mensagem legivel.
 *
 * `status` fica acessivel porque algumas telas querem distinguir os
 * casos — 401 no login e "senha errada", 401 em qualquer outra rota e
 * "sua sessao acabou".
 */
export class ErroApi extends Error {
  // Campo declarado e atribuido a mao, sem "parameter property": o
  // tsconfig do front usa `erasableSyntaxOnly`, que so aceita sintaxe
  // TypeScript apagavel sem transformacao.
  readonly status: number;

  constructor(status: number, mensagem: string) {
    super(mensagem);
    this.name = 'ErroApi';
    this.status = status;
  }
}

/** Formato do 400 do ZodValidationPipe (api/src/common/zod-validation.pipe.ts). */
type CorpoErroZod = { mensagem?: string; erros?: { campo: string; mensagem: string }[] };
/** Formato padrao das excecoes do Nest (401, 404, 409). */
type CorpoErroNest = { message?: string | string[] };

/**
 * Extrai a mensagem do corpo do erro.
 *
 * A API fala em dois formatos: o nosso, do pipe do Zod, e o padrao do
 * Nest. Nas falhas de validacao juntamos as mensagens de campo, que sao
 * mais uteis que o "Dados invalidos" generico.
 */
function lerMensagem(corpo: CorpoErroZod & CorpoErroNest, status: number): string {
  if (corpo.erros?.length) {
    return corpo.erros.map((problema) => problema.mensagem).join('. ');
  }

  if (Array.isArray(corpo.message)) {
    return corpo.message.join('. ');
  }

  return corpo.message ?? corpo.mensagem ?? `Erro ${status} na comunicacao com o servidor.`;
}

type Opcoes = {
  metodo?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  corpo?: unknown;
  token?: string | null;
};

export async function requisitar<T>(caminho: string, opcoes: Opcoes = {}): Promise<T> {
  const { metodo = 'GET', corpo, token } = opcoes;

  let resposta: Response;

  try {
    resposta = await fetch(`${BASE}${caminho}`, {
      method: metodo,
      headers: {
        ...(corpo ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    // Aqui nao ha status: o fetch nem chegou a falar com o servidor.
    // Quase sempre e a API fora do ar ou o CORS barrando.
    throw new ErroApi(0, 'Nao foi possivel falar com o servidor. A API esta rodando?');
  }

  // 204 (o DELETE de usuario) nao tem corpo para desserializar.
  if (resposta.status === 204) {
    return undefined as T;
  }

  const texto = await resposta.text();
  const dados: unknown = texto ? JSON.parse(texto) : null;

  if (!resposta.ok) {
    throw new ErroApi(resposta.status, lerMensagem((dados ?? {}) as CorpoErroZod & CorpoErroNest, resposta.status));
  }

  return dados as T;
}
