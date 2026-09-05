/**
 * Schemas de validacao do auth, compartilhados entre /api e /web.
 *
 * O front valida antes de enviar e a API valida de novo ao receber
 * (CONTEXT.md 4.11) — os dois lados leem estes mesmos schemas, entao
 * nao ha como as regras divergirem.
 */
import { z } from 'zod';

const nome = z
  .string()
  .trim()
  .min(2, 'O nome precisa de ao menos 2 caracteres')
  .max(120, 'O nome nao pode passar de 120 caracteres');

const email = z
  .string()
  .trim()
  .toLowerCase()
  .email('E-mail invalido')
  .max(180, 'O e-mail nao pode passar de 180 caracteres');

/**
 * O teto de 72 nao e estetico: o bcrypt trunca silenciosamente a partir
 * de 72 bytes. Sem o limite, duas senhas diferentes que comecem igual
 * autenticariam uma a outra.
 *
 * A contagem e em BYTES (UTF-8), nao em caracteres: uma senha de 60
 * caracteres acentuados ja passa de 72 bytes e seria truncada em silencio
 * se o teto fosse por String.length. TextEncoder (nao Buffer) porque este
 * schema tambem roda no browser.
 */
const senha = z
  .string()
  .min(8, 'A senha precisa de ao menos 8 caracteres')
  .refine((valor) => new TextEncoder().encode(valor).length <= 72, {
    message: 'A senha nao pode passar de 72 bytes',
  });

export const registrarSchema = z.object({ nome, email, senha });

export const loginSchema = z.object({
  email,
  senha: z.string().min(1, 'Informe a senha'),
});

export const atualizarUsuarioSchema = z
  .object({
    nome: nome.optional(),
    email: email.optional(),
    senha: senha.optional(),
    ativo: z.boolean().optional(),
  })
  .refine((dados) => Object.keys(dados).length > 0, {
    message: 'Informe ao menos um campo para atualizar',
  });

export type RegistrarDto = z.infer<typeof registrarSchema>;
export type LoginDto = z.infer<typeof loginSchema>;
export type AtualizarUsuarioDto = z.infer<typeof atualizarUsuarioSchema>;
