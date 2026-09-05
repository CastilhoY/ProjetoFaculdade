import { ArgumentMetadata, BadRequestException } from '@nestjs/common';
import { registrarSchema } from '@padaria/shared';
import { ZodValidationPipe } from './zod-validation.pipe';

describe('ZodValidationPipe', () => {
  const pipe = new ZodValidationPipe(registrarSchema);
  const metadados = {} as ArgumentMetadata;

  it('normaliza o corpo valido: apara o nome e baixa o e-mail para minusculas', () => {
    const resultado = pipe.transform(
      { nome: '  Yary  ', email: 'YARY@PADARIA.COM', senha: 'senhasegura1' },
      metadados,
    );

    expect(resultado).toEqual({
      nome: 'Yary',
      email: 'yary@padaria.com',
      senha: 'senhasegura1',
    });
  });

  it('recusa senha com menos de 8 caracteres', () => {
    expect(() =>
      pipe.transform(
        { nome: 'Yary', email: 'yary@padaria.com', senha: 'curta' },
        metadados,
      ),
    ).toThrow(BadRequestException);
  });

  it('recusa senha acima de 72 caracteres, que o bcrypt truncaria', () => {
    expect(() =>
      pipe.transform(
        { nome: 'Yary', email: 'yary@padaria.com', senha: 'a'.repeat(73) },
        metadados,
      ),
    ).toThrow(BadRequestException);
  });

  it('recusa senha com 72 caracteres ou menos que passa de 72 bytes em UTF-8', () => {
    // 40 caracteres acentuados: 40 chars, mas 80 bytes em UTF-8 (2 bytes cada).
    const senhaAcentuada = 'á'.repeat(40);
    expect(senhaAcentuada.length).toBeLessThanOrEqual(72);
    expect(new TextEncoder().encode(senhaAcentuada).length).toBeGreaterThan(72);

    expect(() =>
      pipe.transform(
        { nome: 'Yary', email: 'yary@padaria.com', senha: senhaAcentuada },
        metadados,
      ),
    ).toThrow(BadRequestException);
  });

  it('devolve o campo e a mensagem de cada erro', () => {
    expect.assertions(1);

    try {
      pipe.transform(
        { nome: 'Y', email: 'nao-e-email', senha: 'curta' },
        metadados,
      );
    } catch (erro) {
      const resposta = (erro as BadRequestException).getResponse() as {
        erros: { campo: string; mensagem: string }[];
      };
      expect(resposta.erros.map((problema) => problema.campo).sort()).toEqual([
        'email',
        'nome',
        'senha',
      ]);
    }
  });
});
