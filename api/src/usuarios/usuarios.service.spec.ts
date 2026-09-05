import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Usuario } from './usuario.entity';
import { UsuariosService } from './usuarios.service';

describe('UsuariosService', () => {
  let servico: UsuariosService;
  let repositorio: {
    findOne: jest.Mock;
    find: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
  };

  /** Entity completa, com o senha_hash que nunca pode vazar. */
  const entidade = (): Usuario => ({
    id: '11111111-1111-1111-1111-111111111111',
    nome: 'Yary',
    email: 'yary@padaria.com',
    senhaHash: '$2b$10$hashfalsoparateste',
    ativo: true,
    criadoEm: new Date(),
    atualizadoEm: new Date(),
  });

  beforeEach(async () => {
    repositorio = {
      findOne: jest.fn(),
      find: jest.fn(),
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      create: jest.fn((dados) => dados),
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      save: jest.fn((dados) => dados),
    };

    const modulo: TestingModule = await Test.createTestingModule({
      providers: [
        UsuariosService,
        { provide: getRepositoryToken(Usuario), useValue: repositorio },
      ],
    }).compile();

    servico = modulo.get<UsuariosService>(UsuariosService);
  });

  it('criar recusa e-mail ja cadastrado', async () => {
    repositorio.findOne.mockResolvedValue(entidade());

    await expect(
      servico.criar({
        nome: 'Outro',
        email: 'yary@padaria.com',
        senha: 'senhasegura1',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('criar guarda o hash, nunca a senha em texto puro', async () => {
    repositorio.findOne.mockResolvedValue(null);

    await servico.criar({
      nome: 'Yary',
      email: 'yary@padaria.com',
      senha: 'senhasegura1',
    });

    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const salvo = repositorio.save.mock.calls[0][0] as Usuario;
    expect(salvo.senhaHash).toBeDefined();
    expect(salvo.senhaHash).not.toBe('senhasegura1');
    expect(salvo).not.toHaveProperty('senha');
  });

  it('criar devolve o usuario publico, sem senhaHash', async () => {
    repositorio.findOne.mockResolvedValue(null);

    const criado = await servico.criar({
      nome: 'Yary',
      email: 'yary@padaria.com',
      senha: 'senhasegura1',
    });

    expect(criado).not.toHaveProperty('senhaHash');
    expect(criado.email).toBe('yary@padaria.com');
  });

  it('buscarPorId lanca 404 quando nao existe', async () => {
    repositorio.findOne.mockResolvedValue(null);

    await expect(servico.buscarPorId('nao-existe')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('desativar marca ativo = false e nunca apaga a linha', async () => {
    const usuario = entidade();
    repositorio.findOne.mockResolvedValue(usuario);

    await servico.desativar(usuario.id);

    expect(repositorio.save).toHaveBeenCalledWith(
      expect.objectContaining({ id: usuario.id, ativo: false }),
    );
  });

  it('atualizar com { ativo: true } reativa um usuario desativado', async () => {
    const usuario = { ...entidade(), ativo: false };
    repositorio.findOne.mockResolvedValue(usuario);

    const atualizado = await servico.atualizar(usuario.id, { ativo: true });

    expect(atualizado.ativo).toBe(true);
    expect(repositorio.save).toHaveBeenCalledWith(
      expect.objectContaining({ id: usuario.id, ativo: true }),
    );
  });

  it('atualizar com { ativo: false } desativa, mesmo sendo falsy', async () => {
    const usuario = entidade();
    repositorio.findOne.mockResolvedValue(usuario);

    const atualizado = await servico.atualizar(usuario.id, { ativo: false });

    expect(atualizado.ativo).toBe(false);
    expect(repositorio.save).toHaveBeenCalledWith(
      expect.objectContaining({ id: usuario.id, ativo: false }),
    );
  });

  it('listar devolve so os ativos, sem senhaHash', async () => {
    repositorio.find.mockResolvedValue([entidade()]);

    const lista = await servico.listar();

    expect(repositorio.find).toHaveBeenCalledWith(
      expect.objectContaining({ where: { ativo: true } }),
    );
    expect(lista[0]).not.toHaveProperty('senhaHash');
  });
});
