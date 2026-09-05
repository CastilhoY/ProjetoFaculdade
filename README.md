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
#    O script "prepare" do shared/package.json já builda o pacote nesse passo
#    (o npm roda "prepare" de workspace local durante o install) — não é
#    preciso rodar "npm run build -w shared" à parte para subir a API pela
#    primeira vez.
npm install

# 2. Subir o Postgres local (Docker Desktop precisa estar aberto)
docker compose up -d

# 3. Criar o .env da API a partir do modelo
#    Windows (PowerShell):
Copy-Item api\.env.example api\.env
#    Linux/macOS:
cp api/.env.example api/.env

# 3.1 Gerar um JWT_SECRET de verdade e colar no api/.env — a API recusa subir
#     com o valor de exemplo do .env.example
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

# 3.2 Criar o .env do front (opcional: o padrao ja aponta para localhost:3000)
cp web/.env.example web/.env

# 4. Aplicar as migrations — cria as tabelas no banco
npm run migration:run -w api
```

O `api/.env` precisa das variáveis do auth, já presentes no `.env.example`:

| Variável | Para que serve |
| --- | --- |
| `JWT_SECRET` | segredo que assina os tokens — gere um de verdade com o comando do passo 3.1; a API recusa subir com o valor de exemplo do `.env.example` |
| `JWT_EXPIRES_IN` | validade do token (`7d`, `12h`, `30m`...) |
| `WEB_ORIGIN` | origem do front liberada no CORS; o padrão é o Vite local (`http://localhost:5173`) |

O `.env.example` já aponta para `localhost:5433`, a porta que o `docker-compose.yml`
expõe (5433 e não 5432, para não conflitar com um Postgres já instalado na máquina).

### Rodando

Dois terminais, um para cada lado:

```bash
npm run dev:api    # NestJS em http://localhost:3000
npm run dev:web    # React (Vite) em http://localhost:5173
```

**A tela de acesso já é real.** Login e criação de conta chamam a API, a senha passa por
bcrypt e a sessão fica guardada no navegador — F5 não derruba. Para entrar no sistema,
então, você precisa dos três: Docker, `dev:api` e `dev:web`. Sem a API no ar, o formulário
responde "Não foi possível falar com o servidor".

**As telas de dentro ainda não.** Compras, relatórios e cadastros continuam lendo os dados
falsos de `web/src/mocks/dados.ts` — ligá-las na API é o que resta do passo 10. Para mexer
só no visual dessas telas, `npm run dev:web` sozinho ainda basta, sem Docker e sem
migrations; você só não passa da tela de login.

A navegação fica na barra lateral, incluindo a página "Identidade visual", que documenta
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

## Autenticação

Todas as rotas exigem JWT, exceto `POST /auth/registrar` e `POST /auth/login`.

| Rota | Protegida | O que faz |
| --- | --- | --- |
| `POST /auth/registrar` | não | cria a conta e já devolve `{ usuario, token }` |
| `POST /auth/login` | não | `{ usuario, token }` |
| `GET /auth/perfil` | sim | o usuário dono do token |
| `GET /usuarios` | sim | lista os ativos |
| `GET /usuarios/:id` | sim | um usuário |
| `PATCH /usuarios/:id` | sim | altera nome, e-mail e/ou senha |
| `DELETE /usuarios/:id` | sim | soft delete (`ativo = false`) |

**Pela interface:** abra `http://localhost:5173`, clique em "Criar uma agora" na tela de
acesso e preencha nome, e-mail e senha. A conta entra logada e a sessão fica guardada no
navegador.

**Pela linha de comando**, o token vai no header `Authorization: Bearer <token>`. Criando
a primeira conta:

```bash
curl -X POST http://localhost:3000/auth/registrar \
  -H 'Content-Type: application/json' \
  -d '{"nome":"Seu Nome","email":"voce@padaria.com","senha":"senhasegura1"}'
```

Três detalhes que valem saber:

- **O login responde a mesma mensagem** para e-mail inexistente, senha errada e conta
  inativa. É de propósito: distinguir os casos revelaria quem tem conta no sistema.
- **A senha tem teto de 72 caracteres** porque o bcrypt trunca a partir daí.
- **Desativar um usuário derruba o acesso na hora**, mesmo com token válido — o guard
  confere `ativo` no banco a cada requisição.

O usuário de teste com credenciais fixas chega no seed (passo 9).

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
- [x] 4. Módulo de auth (bcrypt, JWT, guard)
- [~] 5. Schemas Zod — os do auth já estão em `shared/src/schemas/`, com o
      `ZodValidationPipe` pronto; falta replicar nos demais módulos
- [ ] 6. CRUD de fornecedores e segmentos
- [ ] 7. CRUD de compras
- [ ] 8. Endpoint de relatórios
- [ ] 9. Seed
- [~] 10. Frontend — identidade visual pronta; **acesso ligado na API** (login, criar
      conta e sessão, via `web/src/services/`). Falta ligar as telas de dados, que ainda
      leem `mocks/dados.ts`, e trocar a navegação por estado por rotas de verdade
- [x] 11. README (falta documentar as credenciais de teste, que dependem do seed)
- [ ] 12. Testes do serviço de relatórios

> As credenciais do usuário de teste serão documentadas aqui quando o seed (passo 9)
> existir.
