import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsuariosService } from '../../usuarios/usuarios.service';
import { JwtAuthGuard } from './jwt-auth.guard';

describe('JwtAuthGuard', () => {
  const usuario = {
    id: '11111111-1111-1111-1111-111111111111',
    nome: 'Yary',
    email: 'yary@padaria.com',
    ativo: true,
  };

  /** Monta um ExecutionContext falso com o header informado. */
  const contextoCom = (authorization?: string) => {
    const requisicao: Record<string, unknown> = { headers: { authorization } };
    return {
      requisicao,
      contexto: {
        switchToHttp: () => ({ getRequest: () => requisicao }),
      } as ExecutionContext,
    };
  };

  const montar = (
    jwt: Partial<JwtService>,
    usuarios: Partial<UsuariosService>,
  ) => new JwtAuthGuard(jwt as JwtService, usuarios as UsuariosService);

  it('recusa requisicao sem header Authorization', async () => {
    const guard = montar(
      { verifyAsync: jest.fn() },
      { buscarPorId: jest.fn() },
    );
    const { contexto } = contextoCom(undefined);

    await expect(guard.canActivate(contexto)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('recusa header que nao seja Bearer', async () => {
    const guard = montar(
      { verifyAsync: jest.fn() },
      { buscarPorId: jest.fn() },
    );
    const { contexto } = contextoCom('Basic abc123');

    await expect(guard.canActivate(contexto)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('recusa token com assinatura invalida ou expirado', async () => {
    const guard = montar(
      { verifyAsync: jest.fn().mockRejectedValue(new Error('jwt expired')) },
      { buscarPorId: jest.fn() },
    );
    const { contexto } = contextoCom('Bearer token-podre');

    await expect(guard.canActivate(contexto)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('recusa token valido de usuario desativado', async () => {
    const guard = montar(
      { verifyAsync: jest.fn().mockResolvedValue({ sub: usuario.id }) },
      {
        buscarPorId: jest.fn().mockResolvedValue({ ...usuario, ativo: false }),
      },
    );
    const { contexto } = contextoCom('Bearer token-valido');

    await expect(guard.canActivate(contexto)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('libera e grava o usuario na requisicao quando o token e valido', async () => {
    const guard = montar(
      { verifyAsync: jest.fn().mockResolvedValue({ sub: usuario.id }) },
      { buscarPorId: jest.fn().mockResolvedValue(usuario) },
    );
    const { contexto, requisicao } = contextoCom('Bearer token-valido');

    await expect(guard.canActivate(contexto)).resolves.toBe(true);
    expect(requisicao.usuario).toEqual(usuario);
  });
});
