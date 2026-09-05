import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Usuario } from './usuario.entity';
import { UsuariosController } from './usuarios.controller';
import { UsuariosService } from './usuarios.service';

// Global pelo mesmo motivo do JwtModule (ver AuthModule): o JwtAuthGuard e
// instanciado no injetor de qualquer modulo que use @UseGuards(JwtAuthGuard),
// entao o UsuariosService precisa ser resolvivel dali, nao so de dentro do
// UsuariosModule. Sem isto, um FornecedoresModule (passo 6) que use o guard
// falharia no bootstrap por dependencia nao resolvida.
@Global()
@Module({
  imports: [TypeOrmModule.forFeature([Usuario])],
  controllers: [UsuariosController],
  providers: [UsuariosService],
  exports: [UsuariosService],
})
export class UsuariosModule {}
