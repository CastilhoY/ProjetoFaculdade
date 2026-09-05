import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { Usuario } from '../usuarios/usuario.entity';
import { UsuariosService } from '../usuarios/usuarios.service';
import { gerarHash } from '../common/senhas';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let servico: AuthService;
  let usuariosService: {
    criar: jest.Mock;
    buscarPorEmail: jest.Mock;
    paraUsuarioPublico: jest.Mock;
  };

  const publico = {
    id: '11111111-1111-1111-1111-111111111111',
    nome: 'Yary',
    email: 'yary@padaria.com',
    ativo: true,
  };

  beforeEach(async () => {
    usuariosService = {
      criar: jest.fn().mockResolvedValue(publico),
      buscarPorEmail: jest.fn(),
      paraUsuarioPublico: jest.fn().mockReturnValue(publico),
    };

    const modulo: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsuariosService, useValue: usuariosService },
        {
          provide: JwtService,
          useValue: { signAsync: jest.fn().mockResolvedValue('token-falso') },
        },
      ],
    }).compile();

    servico = modulo.get<AuthService>(AuthService);
  });

  it('registrar devolve o usuario sem senhaHash, junto com o token', async () => {
    const resposta = await servico.registrar({
      nome: 'Yary',
      email: 'yary@padaria.com',
      senha: 'senhasegura1',
    });

    expect(resposta.usuario).not.toHaveProperty('senhaHash');
    expect(resposta.token).toBe('token-falso');
  });

  it('login com senha errada nao autentica', async () => {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion
    usuariosService.buscarPorEmail.mockResolvedValue({
      ...publico,
      senhaHash: await gerarHash('a-senha-certa'),
    } as Usuario);

    await expect(
      servico.login({ email: 'yary@padaria.com', senha: 'a-senha-errada' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('login com e-mail inexistente devolve a MESMA mensagem da senha errada', async () => {
    usuariosService.buscarPorEmail.mockResolvedValue(null);

    await expect(
      servico.login({ email: 'ninguem@padaria.com', senha: 'senhasegura1' }),
    ).rejects.toThrow('Credenciais invalidas');
  });

  it('login de usuario inativo nao autentica', async () => {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion
    usuariosService.buscarPorEmail.mockResolvedValue({
      ...publico,
      ativo: false,
      senhaHash: await gerarHash('senhasegura1'),
    } as Usuario);

    await expect(
      servico.login({ email: 'yary@padaria.com', senha: 'senhasegura1' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('login correto devolve usuario e token', async () => {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion
    usuariosService.buscarPorEmail.mockResolvedValue({
      ...publico,
      senhaHash: await gerarHash('senhasegura1'),
    } as Usuario);

    const resposta = await servico.login({
      email: 'yary@padaria.com',
      senha: 'senhasegura1',
    });

    expect(resposta.usuario).toEqual(publico);
    expect(resposta.token).toBe('token-falso');
  });
});
