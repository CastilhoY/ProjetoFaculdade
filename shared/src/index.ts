/**
 * Codigo compartilhado entre /api e /web.
 *
 * - tipos.ts  -> contrato do dominio (entities e respostas da API)
 * - (passo 5) -> schemas Zod, reaproveitados na validacao dos dois lados
 */

export * from './tipos';
export * from './schemas/auth';

/** Sanity check do workspace: prova que o pacote esta ligado nos dois lados. */
export const SHARED_OK = 'pacote shared conectado';
