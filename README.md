# Sistema de Controle de Compras — Padaria

Projeto acadêmico para centralizar e comparar as compras feitas junto aos fornecedores de
uma padaria. O usuário lança as compras ao longo do mês e extrai relatórios de onde o
dinheiro foi gasto.

As decisões de escopo, arquitetura e regras de negócio estão em [`CONTEXT.md`](./CONTEXT.md).
Leia antes de implementar qualquer coisa.

## Stack

| Camada           | Escolha                                       |
| ---------------- | --------------------------------------------- |
| Banco            | PostgreSQL (Docker no dev, Neon em produção)  |
| Backend          | NestJS + TypeScript                           |
| ORM / Migrations | TypeORM (`synchronize: false`)                |
| Frontend         | React + TypeScript (Vite)                     |
| Validação        | Zod (backend e frontend)                      |
| Hash de senha    | bcrypt                                        |

Monorepo com npm workspaces: `api/` (NestJS), `web/` (React) e `shared/` (tipos do
domínio e, no passo 5, os schemas Zod). Detalhes em
[Tipos compartilhados](#tipos-compartilhados-shared).

## Pré-requisitos

- Node.js 20+
- Docker Desktop (para o Postgres local)

## Primeira execução

```bash
# 1. Instalar dependências — na RAIZ. Um install só resolve api, web e shared.
npm install

# 2. Subir o Postgres local (Docker Desktop precisa estar aberto)
docker compose up -d

# 3. Criar o .env da API a partir do modelo
#    Windows (PowerShell):
Copy-Item api\.env.example api\.env
#    Linux/macOS:
cp api/.env.example api/.env

# 4. Aplicar as migrations — cria as tabelas no banco
npm run migration:run -w api
```

O `.env.example` já aponta para `localhost:5433`, a porta que o `docker-compose.yml`
expõe (5433 e não 5432, para não conflitar com um Postgres já instalado na máquina).

### Rodando

Dois terminais, um para cada lado:

```bash
npm run dev:api    # NestJS em http://localhost:3000
npm run dev:web    # React (Vite) em http://localhost:5173
```

O front ainda **não chama a API**: as telas rodam com os dados falsos de
`web/src/mocks/dados.ts`. Ou seja, para conferir só a interface, `npm run dev:web` basta
— sem Docker e sem migrations. O Postgres e as migrations são necessários apenas para a
API.

A tela de login é uma casca: qualquer clique em "Entrar" já entra (não há auth ainda). A
navegação fica na barra lateral, incluindo a página "Identidade visual", que documenta
cores, tipografia e componentes.

## Tipos compartilhados (`shared/`)

**Todo tipo de domínio mora em `shared/src/tipos.ts`** — `Fornecedor`, `Segmento`,
`Compra`, `ItemRelatorio`, `FiltroNota` e companhia. Esse arquivo é o contrato entre API e
front: se um lado mudar o formato, o TypeScript acusa no outro. Não redeclare esses tipos
dentro de `api/` ou `web/` — importe.

```ts
import type { Fornecedor, ItemRelatorio } from '@padaria/shared';
```

Cada lado consome o pacote de um jeito:

| Lado | Como resolve | Precisa buildar o shared? |
| --- | --- | --- |
| `web/` | alias no `vite.config.ts` + `paths` no `tsconfig.app.json` — lê o fonte direto | Não |
| `api/` | `node_modules/@padaria/shared` → `shared/dist` (npm workspaces) | Sim: `npm run build -w shared` |

`shared/dist` está no `.gitignore`, então rode `npm run build -w shared` antes de subir a
API depois de mexer em `shared/` (o `npm run build` da raiz já faz isso).

Os schemas Zod (passo 5) entram nesse mesmo pacote e vão passar a inferir boa parte
desses tipos.

## ⚠️ Ao puxar alterações do repositório

**As migrations NÃO rodam sozinhas.** Um `git pull` traz apenas o arquivo da migration —
o banco de cada dev é local e continua com o schema antigo até o comando ser executado.

Nada roda automaticamente por duas razões, ambas propositais:

- `synchronize: false` no `data-source.ts` — o TypeORM nunca altera o schema sozinho a
  partir das entities. Toda mudança passa por uma migration versionada (regra 4.6 do
  CONTEXT).
- `migrationsRun` não está ligado — subir a API não aplica migrations pendentes.

Então, **depois de todo pull que mexeu em entity ou migration**:

```bash
npm run migration:run -w api
```

Se esquecer, o sintoma é erro de coluna inexistente em runtime — confuso de diagnosticar.
Para conferir o que está pendente antes:

```bash
npm run typeorm -w api -- migration:show
```

Migration já aplicada aparece com `[X]`; pendente, com `[ ]`.

## Comandos de migration

Todos rodam de dentro de `api/` (ou da raiz, acrescentando `-w api`).

| Comando | O que faz |
| --- | --- |
| `npm run migration:generate -- src/database/migrations/NomeDaMigration` | Compara as entities com o schema real do banco e **escreve** um arquivo com o SQL da diferença. Não toca no banco. |
| `npm run migration:run` | **Executa** as migrations pendentes, dentro de uma transação. |
| `npm run migration:revert` | Desfaz a última migration aplicada (roda o método `down`). |
| `npm run typeorm -- migration:show` | Lista as migrations e quais já foram aplicadas. |

O TypeORM controla o que já rodou na tabela `migrations`, criada por ele. Rodar
`migration:run` duas vezes não duplica nada.

### Fluxo ao alterar o schema

1. Altere a entity (`*.entity.ts`).
2. Gere a migration com `migration:generate`.
3. **Leia o SQL gerado.** Migration gerada automaticamente se revisa sempre.
4. Aplique com `migration:run`.
5. Commite a entity **e** o arquivo da migration juntos.

Para confirmar que entities e banco estão em sincronia, rode `migration:generate` de novo:
a resposta esperada é `No changes in database schema were found`.

### Duas armadilhas conhecidas

- **Toda coluna `nullable` precisa de `type` explícito** no `@Column`. Sem ele, o TypeORM
  infere o tipo da coluna a partir do tipo TypeScript, e uma união como `string | null`
  vira `Object` em runtime — o generate falha com `DataTypeNotSupportedError`.
- **Propriedades de entity usam `!`** (`id!: string`). Quem preenche os campos é o TypeORM
  em runtime, então o compilador acusaria "não inicializada no construtor" sem essa marca.

## Banco de dados

Quatro tabelas: `usuarios`, `fornecedores`, `segmentos` e `compras`. O detalhamento de
colunas e as decisões de modelagem estão na seção 3 do `CONTEXT.md`.

```bash
docker compose up -d      # sobe em segundo plano
docker compose down       # para o container (os dados ficam no volume)
docker compose down -v    # apaga container E volume — perde o banco
```

Acesso via psql:

```bash
docker exec -it padaria_postgres psql -U padaria -d padaria_db
```

## Estado atual

- [x] 1. Scaffold do monorepo
- [x] 2. Conexão com o banco (Docker + TypeORM)
- [x] 3. Entities e migration inicial
- [ ] 4. Módulo de auth (bcrypt, JWT, guard)
- [ ] 5. Schemas Zod em `shared/` + `ZodValidationPipe` (os tipos do domínio já estão lá)
- [ ] 6. CRUD de fornecedores e segmentos
- [ ] 7. CRUD de compras
- [ ] 8. Endpoint de relatórios
- [ ] 9. Seed
- [~] 10. Frontend — identidade visual e telas base prontas, rodando com mocks; falta
      ligar na API (`web/src/services/`)
- [x] 11. README (falta documentar as credenciais de teste, que dependem do seed)
- [ ] 12. Testes do serviço de relatórios

> As credenciais do usuário de teste serão documentadas aqui quando o seed (passo 9)
> existir.
