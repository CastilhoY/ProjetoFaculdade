import * as bcrypt from 'bcrypt';

/**
 * Custo do bcrypt (CONTEXT.md 4.5). Um unico lugar: o auth e a troca de
 * senha em PATCH /usuarios/:id precisam usar exatamente o mesmo.
 */
const CUSTO = 10;

export function gerarHash(senha: string): Promise<string> {
  return bcrypt.hash(senha, CUSTO);
}

export function conferirSenha(senha: string, hash: string): Promise<boolean> {
  return bcrypt.compare(senha, hash);
}
