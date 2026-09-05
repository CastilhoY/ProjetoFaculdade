/**
 * Autenticacao do lado do front.
 *
 * Guarda o token no localStorage e conversa com as rotas /auth da API.
 * O tipo Usuario vem do shared: e o mesmo contrato que a API devolve,
 * entao se um lado mudar o formato o TypeScript acusa no outro
 * (CLAUDE.md 2.1).
 */

import type { LoginDto, RegistrarDto, RespostaAutenticacao, Usuario } from '@padaria/shared';
import { requisitar } from './api';

/**
 * O token vive no localStorage e nao so em memoria para o F5 nao
 * derrubar a sessao — atrapalharia justamente na demonstracao.
 */
const CHAVE_TOKEN = 'padaria.token';

export function lerToken(): string | null {
  return localStorage.getItem(CHAVE_TOKEN);
}

function guardarToken(token: string): void {
  localStorage.setItem(CHAVE_TOKEN, token);
}

export function sair(): void {
  localStorage.removeItem(CHAVE_TOKEN);
}

export async function entrar(dados: LoginDto): Promise<Usuario> {
  const resposta = await requisitar<RespostaAutenticacao>('/auth/login', {
    metodo: 'POST',
    corpo: dados,
  });

  guardarToken(resposta.token);
  return resposta.usuario;
}

/** Registrar ja devolve token: a conta nova entra logada, sem repetir a senha. */
export async function cadastrar(dados: RegistrarDto): Promise<Usuario> {
  const resposta = await requisitar<RespostaAutenticacao>('/auth/registrar', {
    metodo: 'POST',
    corpo: dados,
  });

  guardarToken(resposta.token);
  return resposta.usuario;
}

/**
 * Revalida o token guardado contra a API.
 *
 * Chamado uma vez, ao abrir a aplicacao. Devolve null quando nao ha
 * token ou quando ele nao vale mais — expirado, ou de uma conta que foi
 * desativada — e nesse caso limpa o que estava guardado, para o usuario
 * cair no login em vez de tomar erro na primeira tela.
 */
export async function recuperarSessao(): Promise<Usuario | null> {
  const token = lerToken();

  if (!token) {
    return null;
  }

  try {
    return await requisitar<Usuario>('/auth/perfil', { token });
  } catch {
    sair();
    return null;
  }
}
