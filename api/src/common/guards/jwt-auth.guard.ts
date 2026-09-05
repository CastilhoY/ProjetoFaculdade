import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Usuario } from '@padaria/shared';
import { UsuariosService } from '../../usuarios/usuarios.service';

/**
 * Formato minimo da requisicao que o guard le e escreve.
 *
 * usuario e opcional de proposito: so existe depois que este guard rodou e
 * validou o token. Exportada daqui (e nao redeclarada) para o decorator
 * UsuarioAtual usar o mesmo tipo — ver comentario la.
 */
export interface RequisicaoComUsuario {
  headers: { authorization?: string };
  usuario?: Usuario;
}

/**
 * Confere o JWT do header Authorization e poe o usuario na requisicao.
 *
 * Escrito a mao, sem passport: sao ~20 linhas legiveis, contra 4
 * dependencias a mais (CLAUDE.md 2.5).
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usuariosService: UsuariosService,
  ) {}

  async canActivate(contexto: ExecutionContext): Promise<boolean> {
    const requisicao = contexto
      .switchToHttp()
      .getRequest<RequisicaoComUsuario>();
    const token = this.extrairToken(requisicao.headers?.authorization);

    if (!token) {
      throw new UnauthorizedException('Token nao informado');
    }

    try {
      const payload = await this.jwtService.verifyAsync<{ sub: string }>(token);

      // A consulta ao banco custa uma ida por requisicao, e e proposital:
      // JWT nao tem como ser revogado, entao sem isto um usuario desativado
      // continuaria entrando ate o token expirar — uma semana, no nosso caso.
      const usuario = await this.usuariosService.buscarPorId(payload.sub);

      if (!usuario.ativo) {
        throw new UnauthorizedException();
      }

      requisicao.usuario = usuario;
      return true;
    } catch {
      // Assinatura invalida, token expirado, usuario apagado ou desativado:
      // tudo cai no mesmo 401, sem dizer qual foi o caso.
      throw new UnauthorizedException('Token invalido ou expirado');
    }
  }

  private extrairToken(cabecalho?: string): string | null {
    if (!cabecalho) {
      return null;
    }

    const [tipo, token] = cabecalho.split(' ');
    return tipo === 'Bearer' && token ? token : null;
  }
}
