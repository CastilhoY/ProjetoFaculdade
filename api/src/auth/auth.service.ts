import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type {
  LoginDto,
  RegistrarDto,
  RespostaAutenticacao,
  Usuario as UsuarioPublico,
} from '@padaria/shared';
import { conferirSenha } from '../common/senhas';
import { UsuariosService } from '../usuarios/usuarios.service';

/** Mensagem unica de falha no login — ver comentario em login(). */
const CREDENCIAIS_INVALIDAS = 'Credenciais invalidas';

/**
 * Hash descartavel, sem usuario nenhum por tras, usado so para gastar o
 * mesmo tempo de bcrypt quando o e-mail nao existe. Sem ele, o login
 * responderia em microssegundos para e-mail inexistente e em dezenas de
 * milissegundos para senha errada, e a diferenca de tempo entregaria quem
 * tem conta — a mesma enumeracao que a mensagem unica tenta evitar.
 */
const HASH_DESCARTAVEL =
  '$2b$10$D3NLAuEBgnbvZkQptConleFfXE6YRh8L55psnrC5D3w5E8/ta9KT2';

@Injectable()
export class AuthService {
  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly jwtService: JwtService,
  ) {}

  /** Registrar ja devolve token: o usuario entra logado, sem repetir a senha. */
  async registrar(dados: RegistrarDto): Promise<RespostaAutenticacao> {
    const usuario = await this.usuariosService.criar(dados);
    return { usuario, token: await this.assinar(usuario) };
  }

  async login(dados: LoginDto): Promise<RespostaAutenticacao> {
    const entidade = await this.usuariosService.buscarPorEmail(dados.email);
    const senhaConfere = await conferirSenha(
      dados.senha,
      entidade ? entidade.senhaHash : HASH_DESCARTAVEL,
    );

    // Mesma mensagem para e-mail inexistente, senha errada e conta inativa:
    // distinguir os casos entregaria a um atacante a lista de quem tem conta.
    if (!entidade || !entidade.ativo || !senhaConfere) {
      throw new UnauthorizedException(CREDENCIAIS_INVALIDAS);
    }

    const usuario = this.usuariosService.paraUsuarioPublico(entidade);
    return { usuario, token: await this.assinar(usuario) };
  }

  /**
   * O payload viaja em Base64, nao criptografado: qualquer um le o
   * conteudo. Por isso vai so o id e o e-mail, nunca o senhaHash.
   */
  private assinar(usuario: UsuarioPublico): Promise<string> {
    return this.jwtService.signAsync({ sub: usuario.id, email: usuario.email });
  }
}
