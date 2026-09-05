import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  loginSchema,
  registrarSchema,
  type LoginDto,
  type RegistrarDto,
  type RespostaAutenticacao,
  type Usuario,
} from '@padaria/shared';
import { UsuarioAtual } from '../common/decorators/usuario-atual.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /** Publico (CONTEXT.md 7). */
  @Post('registrar')
  registrar(
    @Body(new ZodValidationPipe(registrarSchema)) dados: RegistrarDto,
  ): Promise<RespostaAutenticacao> {
    return this.authService.registrar(dados);
  }

  /** Publico. 200 em vez do 201 que o Nest daria por padrao no POST. */
  @HttpCode(HttpStatus.OK)
  @Post('login')
  login(
    @Body(new ZodValidationPipe(loginSchema)) dados: LoginDto,
  ): Promise<RespostaAutenticacao> {
    return this.authService.login(dados);
  }

  @UseGuards(JwtAuthGuard)
  @Get('perfil')
  perfil(@UsuarioAtual() usuario: Usuario): Usuario {
    return usuario;
  }
}
