import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule, type JwtModuleOptions } from '@nestjs/jwt';
import { UsuariosModule } from '../usuarios/usuarios.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  imports: [
    UsuariosModule,
    JwtModule.registerAsync({
      // Global para o JwtAuthGuard funcionar dentro do UsuariosModule sem
      // que ele precise importar o AuthModule — que ja importa o
      // UsuariosModule, e fecharia um ciclo.
      global: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService): JwtModuleOptions => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        // O tipo de signOptions.expiresIn do jsonwebtoken (via @types) exige um
        // literal tipo "7d", nao "string" generico — o cast aqui e so para o
        // compilador aceitar o valor lido do .env, sem mudar o comportamento.
        signOptions: {
          expiresIn: config.get<string>('JWT_EXPIRES_IN', '7d'),
        } as JwtModuleOptions['signOptions'],
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
