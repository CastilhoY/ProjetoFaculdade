import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';
import { ZodType } from 'zod';

/**
 * Valida o corpo da requisicao contra um schema Zod.
 *
 * Uso: @Body(new ZodValidationPipe(registrarSchema)) dados: RegistrarDto
 *
 * O NestJS traz o class-validator por padrao, mas a decisao do projeto foi
 * Zod (CONTEXT.md 4.11), para os mesmos schemas valerem no front e na API.
 */
@Injectable()
export class ZodValidationPipe implements PipeTransform {
  constructor(private readonly schema: ZodType) {}

  // metadados nao e usado: o schema ja vem fixado no construtor.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  transform(valor: unknown, _metadados: ArgumentMetadata): unknown {
    const resultado = this.schema.safeParse(valor);

    if (!resultado.success) {
      // O erro cru do Zod e verboso demais para o front consumir:
      // reduzimos a par de campo + mensagem.
      throw new BadRequestException({
        mensagem: 'Dados invalidos',
        erros: resultado.error.issues.map((problema) => ({
          campo: problema.path.join('.'),
          mensagem: problema.message,
        })),
      });
    }

    return resultado.data;
  }
}
