import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Sem isto o navegador barra as chamadas do front antes de sairem: o
  // Vite serve em 5173 e a API em 3000, origens diferentes. Vale so para
  // desenvolvimento; em producao os dois ficam atras do mesmo dominio.
  app.enableCors({
    origin: process.env.WEB_ORIGIN ?? 'http://localhost:5173',
  });

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
