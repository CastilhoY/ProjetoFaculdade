import { ExecutionContext, createParamDecorator } from '@nestjs/common';
import type { Usuario } from '@padaria/shared';

/** Formato minimo da requisicao que o decorator le. */
interface RequisicaoComUsuario {
  usuario: Usuario;
}

/**
 * Devolve o usuario que o JwtAuthGuard gravou na requisicao.
 *
 * Uso: perfil(@UsuarioAtual() usuario: Usuario)
 *
 * So funciona em rota protegida pelo guard — sem ele, vem undefined.
 */
export const UsuarioAtual = createParamDecorator(
  (_dados: unknown, contexto: ExecutionContext): Usuario => {
    return contexto.switchToHttp().getRequest<RequisicaoComUsuario>().usuario;
  },
);
