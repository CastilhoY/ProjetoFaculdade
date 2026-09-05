import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { Usuario as UsuarioPublico } from '@padaria/shared';
import { gerarHash } from '../common/senhas';
import { Usuario } from './usuario.entity';

/**
 * Unico ponto do sistema que fala com a tabela usuarios.
 *
 * O AuthService nao injeta repositorio: ele depende deste service. Assim
 * nenhum service acumula logica de dois dominios (CLAUDE.md 1).
 */
@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(Usuario)
    private readonly repositorio: Repository<Usuario>,
  ) {}

  /**
   * Converte a entity no tipo publico do contrato. E aqui que o senhaHash
   * fica de fora — o campo so vaza se alguem o escrever a mao (CONTEXT.md 4.5).
   */
  paraUsuarioPublico(usuario: Usuario): UsuarioPublico {
    return {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      ativo: usuario.ativo,
    };
  }

  async criar(dados: {
    nome: string;
    email: string;
    senha: string;
  }): Promise<UsuarioPublico> {
    const jaCadastrado = await this.repositorio.findOne({
      where: { email: dados.email },
    });

    if (jaCadastrado) {
      throw new ConflictException('E-mail ja cadastrado');
    }

    const usuario = this.repositorio.create({
      nome: dados.nome,
      email: dados.email,
      senhaHash: await gerarHash(dados.senha),
    });

    await this.repositorio.save(usuario);
    return this.paraUsuarioPublico(usuario);
  }

  async listar(): Promise<UsuarioPublico[]> {
    const usuarios = await this.repositorio.find({
      where: { ativo: true },
      order: { nome: 'ASC' },
    });

    return usuarios.map((usuario) => this.paraUsuarioPublico(usuario));
  }

  async buscarPorId(id: string): Promise<UsuarioPublico> {
    return this.paraUsuarioPublico(await this.buscarEntidade(id));
  }

  /**
   * Devolve a ENTITY, com o senhaHash: o AuthService precisa dele para o
   * bcrypt.compare. E o unico metodo que escapa do paraUsuarioPublico, e
   * por isso nenhum controller o expoe.
   */
  buscarPorEmail(email: string): Promise<Usuario | null> {
    return this.repositorio.findOne({ where: { email } });
  }

  async atualizar(
    id: string,
    dados: { nome?: string; email?: string; senha?: string; ativo?: boolean },
  ): Promise<UsuarioPublico> {
    const usuario = await this.buscarEntidade(id);

    if (dados.email && dados.email !== usuario.email) {
      const outro = await this.repositorio.findOne({
        where: { email: dados.email },
      });
      if (outro) {
        throw new ConflictException('E-mail ja cadastrado');
      }
      usuario.email = dados.email;
    }

    if (dados.nome) {
      usuario.nome = dados.nome;
    }

    if (dados.senha) {
      usuario.senhaHash = await gerarHash(dados.senha);
    }

    // Checagem de undefined, nao de truthiness: "if (dados.ativo)" ignoraria
    // { ativo: false } e desativar por aqui viraria um no-op silencioso. E o
    // unico caminho de volta para um usuario que caiu em DELETE /usuarios/:id.
    if (dados.ativo !== undefined) {
      usuario.ativo = dados.ativo;
    }

    await this.repositorio.save(usuario);
    return this.paraUsuarioPublico(usuario);
  }

  /** Soft delete: usuario sai da listagem mas continua no historico (CONTEXT.md 4.1). */
  async desativar(id: string): Promise<void> {
    const usuario = await this.buscarEntidade(id);
    usuario.ativo = false;
    await this.repositorio.save(usuario);
  }

  private async buscarEntidade(id: string): Promise<Usuario> {
    const usuario = await this.repositorio.findOne({ where: { id } });

    if (!usuario) {
      throw new NotFoundException('Usuario nao encontrado');
    }

    return usuario;
  }
}
