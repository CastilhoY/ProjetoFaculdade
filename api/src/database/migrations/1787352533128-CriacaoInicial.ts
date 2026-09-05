import { MigrationInterface, QueryRunner } from 'typeorm';

export class CriacaoInicial1787352533128 implements MigrationInterface {
  name = 'CriacaoInicial1787352533128';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "fornecedores" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "nome" character varying(120) NOT NULL, "documento" character varying(18), "telefone" character varying(20), "email" character varying(180), "ativo" boolean NOT NULL DEFAULT true, "criado_em" TIMESTAMP NOT NULL DEFAULT now(), "atualizado_em" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_ae083fb76c67d75085702122bbe" UNIQUE ("documento"), CONSTRAINT "PK_6ba3f90e4a18a597d11b763fc02" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "segmentos" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "nome" character varying(80) NOT NULL, "ativo" boolean NOT NULL DEFAULT true, "criado_em" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_f79559823fce5adc31f55fe8980" UNIQUE ("nome"), CONSTRAINT "PK_ebf7e03ec680bc58490ed09a101" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "usuarios" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "nome" character varying(120) NOT NULL, "email" character varying(180) NOT NULL, "senha_hash" character varying(60) NOT NULL, "ativo" boolean NOT NULL DEFAULT true, "criado_em" TIMESTAMP NOT NULL DEFAULT now(), "atualizado_em" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_446adfc18b35418aac32ae0b7b5" UNIQUE ("email"), CONSTRAINT "PK_d7281c63c176e152e4c531594a8" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "compras" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "fornecedor_id" uuid NOT NULL, "segmento_id" uuid NOT NULL, "usuario_id" uuid NOT NULL, "valor" numeric(12,2) NOT NULL, "data_compra" date NOT NULL, "com_nota" boolean NOT NULL, "numero_nota" character varying(60), "observacao" text, "criado_em" TIMESTAMP NOT NULL DEFAULT now(), "atualizado_em" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "CHK_cb9108fb7cf5d8e479f7118a43" CHECK ("valor" > 0), CONSTRAINT "PK_63037d5249eefe140e3587ff6f2" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_f8bd3e64a200abcf1b983ddf34" ON "compras"  ("fornecedor_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_037ece820d7f15eafe476f886a" ON "compras"  ("segmento_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_c53d57c78b10e2ba5a60a5261c" ON "compras"  ("data_compra") `,
    );
    await queryRunner.query(
      `ALTER TABLE "compras" ADD CONSTRAINT "FK_f8bd3e64a200abcf1b983ddf34b" FOREIGN KEY ("fornecedor_id") REFERENCES "fornecedores"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "compras" ADD CONSTRAINT "FK_037ece820d7f15eafe476f886a8" FOREIGN KEY ("segmento_id") REFERENCES "segmentos"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "compras" ADD CONSTRAINT "FK_ec0332a11c8fa9c4330aaca0aea" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "compras" DROP CONSTRAINT "FK_ec0332a11c8fa9c4330aaca0aea"`,
    );
    await queryRunner.query(
      `ALTER TABLE "compras" DROP CONSTRAINT "FK_037ece820d7f15eafe476f886a8"`,
    );
    await queryRunner.query(
      `ALTER TABLE "compras" DROP CONSTRAINT "FK_f8bd3e64a200abcf1b983ddf34b"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_c53d57c78b10e2ba5a60a5261c"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_037ece820d7f15eafe476f886a"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_f8bd3e64a200abcf1b983ddf34"`,
    );
    await queryRunner.query(`DROP TABLE "compras"`);
    await queryRunner.query(`DROP TABLE "usuarios"`);
    await queryRunner.query(`DROP TABLE "segmentos"`);
    await queryRunner.query(`DROP TABLE "fornecedores"`);
  }
}
