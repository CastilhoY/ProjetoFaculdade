import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  UseGuards,
} from '@nestjs/common';
import {
  atualizarUsuarioSchema,
  type AtualizarUsuarioDto,
  type Usuario,
} from '@padaria/shared';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { UsuariosService } from './usuarios.service';

@UseGuards(JwtAuthGuard)
@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  /** Sem paginacao: a regra 4.7 do CONTEXT vale para compras, que e o que cresce. */
  @Get()
  listar(): Promise<Usuario[]> {
    return this.usuariosService.listar();
  }

  @Get(':id')
  buscar(@Param('id', ParseUUIDPipe) id: string): Promise<Usuario> {
    return this.usuariosService.buscarPorId(id);
  }

  @Patch(':id')
  atualizar(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(atualizarUsuarioSchema))
    dados: AtualizarUsuarioDto,
  ): Promise<Usuario> {
    return this.usuariosService.atualizar(id, dados);
  }

  /** Soft delete (CONTEXT.md 4.1): a linha continua no banco com ativo = false. */
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async desativar(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.usuariosService.desativar(id);
  }
}
