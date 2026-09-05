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
    const senhaConfere = entidade
      ? await conferirSenha(dados.senha, entidade.senhaHash)
      : false;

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
