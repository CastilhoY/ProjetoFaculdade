import { ExecutionContext, createParamDecorator } from '@nestjs/common';
import type { Usuario } from '@padaria/shared';
import type { RequisicaoComUsuario } from '../guards/jwt-auth.guard';

/**
 * Devolve o usuario que o JwtAuthGuard gravou na requisicao.
 *
 * Uso: perfil(@UsuarioAtual() usuario: Usuario)
 *
 * O tipo de retorno e Usuario (nao Usuario | undefined) porque este
 * decorator so faz sentido em rota protegida pelo JwtAuthGuard — e o guard
 * quem garante que o campo existe antes do handler rodar. Sem o guard, o
 * campo vem undefined em runtime mesmo assim; o contrato aqui pressupoe a
 * rota protegida.
 */
export const UsuarioAtual = createParamDecorator(
  (_dados: unknown, contexto: ExecutionContext): Usuario => {
    return contexto.switchToHttp().getRequest<RequisicaoComUsuario>()
      .usuario as Usuario;
  },
);
