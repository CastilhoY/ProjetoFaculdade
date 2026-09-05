import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule, type JwtModuleOptions } from '@nestjs/jwt';
import { UsuariosModule } from '../usuarios/usuarios.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

/** Valor de exemplo do .env.example — nunca pode chegar em runtime de verdade. */
const JWT_SECRET_PLACEHOLDER = 'troque-isto-por-uma-string-longa-e-aleatoria';

@Module({
  imports: [
    UsuariosModule,
    JwtModule.registerAsync({
      // Global para o JwtAuthGuard funcionar dentro do UsuariosModule sem
      // que ele precise importar o AuthModule — que ja importa o
      // UsuariosModule, e fecharia um ciclo.
      global: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService): JwtModuleOptions => {
        const secret = config.get<string>('JWT_SECRET', '');

        // Recusa o boot em vez de assinar token com um segredo publico e
        // versionado — quem copiou o .env.example sem trocar o valor cai
        // aqui, e nao numa API rodando insegura em silencio.
        if (!secret || secret === JWT_SECRET_PLACEHOLDER) {
          throw new Error(
            'JWT_SECRET nao configurado ou ainda com o valor de exemplo do ' +
              '.env.example. Gere um segredo de verdade (README, secao ' +
              '"Primeira execucao") e defina JWT_SECRET em api/.env antes de subir a API.',
          );
        }

        return {
          secret,
          // O tipo de signOptions.expiresIn do jsonwebtoken (via @types) exige um
          // literal tipo "7d", nao "string" generico — o cast aqui e so para o
          // compilador aceitar o valor lido do .env, sem mudar o comportamento.
          signOptions: {
            expiresIn: config.get<string>('JWT_EXPIRES_IN', '7d'),
          } as JwtModuleOptions['signOptions'],
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
