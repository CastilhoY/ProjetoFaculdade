Context · MD

# Contexto do Projeto — Sistema de Controle de Compras (Padaria)

> Este arquivo é a fonte de verdade sobre escopo, decisões de arquitetura e regras de
> negócio do projeto. Leia antes de gerar ou alterar código. Se alguma instrução
> conflitar com o que está aqui, avise antes de implementar.

---

## 1. Visão geral

Projeto acadêmico (faculdade). Objetivo: auxiliar uma padaria a **centralizar e comparar
as compras feitas junto aos seus fornecedores**.

O usuário (dono ou funcionário da padaria) alimenta a tela de compras ao longo do mês com
os lançamentos que fez. No fim do período, extrai relatórios que mostram onde o dinheiro
foi gasto.

**Princípio norteador: simplicidade.** É um projeto de faculdade, não um ERP. Prefira
sempre a solução funcional e legível à solução "escalável". Não adicione camadas,
abstrações, filas, cache ou microserviços. Se estiver em dúvida entre duas abordagens,
escolha a mais simples.

### Funcionalidades no escopo

1. **Autenticação** — cadastro de usuário (CRUD), login, senha com hash.
2. **CRUD de fornecedores.**
3. **CRUD de segmentos** (ex.: Mercearia, Embalagem, Laticínios, Hortifruti).
4. **Lançamento de compras** — fornecedor, valor, data, segmento, com/sem nota fiscal.
5. **Relatórios** — dois, descritos na seção 6.

### Explicitamente FORA do escopo

- **Itemização de compras.** Cada compra guarda um **valor total único**. Não existe
  tabela de produtos, quantidade ou preço unitário. Se isso surgir, é "trabalho futuro".
- Multi-tenant (várias padarias no mesmo sistema). É uma padaria só.
- Upload/anexo de imagem da nota fiscal.
- Contas a pagar, fluxo de caixa, controle de estoque.
- Integração com SEFAZ ou leitura de XML de NF-e.
- Perfis/roles diferenciados (admin vs operador). Todo usuário autenticado tem os mesmos
  poderes.

---

## 2. Stack (decidido)

| Camada           | Escolha                                                  |
| ---------------- | -------------------------------------------------------- |
| Banco de dados   | **Neon** (PostgreSQL serverless, free tier)              |
| Backend          | **NestJS** + TypeScript                                  |
| ORM / Migrations | **TypeORM** (migrations versionadas, nada de SQL manual) |
| Frontend         | **React** + TypeScript                                   |
| Validação        | **Zod** (no backend E no frontend)                       |
| Hash de senha    | **bcrypt** (cost 10)                                     |
| Estrutura        | **Monorepo** — um repositório Git com `/api` e `/web`    |

### Por que NestJS

A disciplina exige linguagem orientada a objetos. NestJS é obrigatoriamente OOP:
controllers, services e repositories são classes, com injeção de dependência via
construtor. Isso torna encapsulamento, abstração e inversão de dependência **visíveis no
código** — algo que Express puro com funções soltas não entrega. As entities do TypeORM
também são classes, reforçando o ponto.

### Notas sobre o Neon

- Free tier: ~0,5 GB de storage, 100 CU-horas/mês, scale-to-zero. Se estourar o limite,
  o compute suspende mas **os dados não são apagados**.
- A conexão exige SSL. A connection string do Neon já vem com `?sslmode=require`.
- Em desenvolvimento local, subir Postgres via Docker. Não depender de internet para codar.
- Usar a connection string **pooled** (com `-pooler` no host) para a aplicação.

---

## 3. Modelo de dados — 4 tabelas

```
usuarios ─┐
          ├──< compras >── fornecedores
segmentos ┘
```

### `usuarios`

| Campo         | Tipo      | Observação   |
| ------------- | --------- | ------------ |
| id            | uuid      | PK           |
| nome          | varchar   |              |
| email         | varchar   | UNIQUE       |
| senha_hash    | varchar   | bcrypt       |
| ativo         | boolean   | default true |
| criado_em     | timestamp |              |
| atualizado_em | timestamp |              |

### `fornecedores`

| Campo         | Tipo      | Observação                 |
| ------------- | --------- | -------------------------- |
| id            | uuid      | PK                         |
| nome          | varchar   |                            |
| documento     | varchar   | CNPJ/CPF, UNIQUE, nullable |
| telefone      | varchar   | nullable                   |
| email         | varchar   | nullable                   |
| ativo         | boolean   | default true               |
| criado_em     | timestamp |                            |
| atualizado_em | timestamp |                            |

### `segmentos`

| Campo     | Tipo      | Observação   |
| --------- | --------- | ------------ |
| id        | uuid      | PK           |
| nome      | varchar   | UNIQUE       |
| ativo     | boolean   | default true |
| criado_em | timestamp |              |

### `compras`

| Campo         | Tipo          | Observação                                                |
| ------------- | ------------- | --------------------------------------------------------- |
| id            | uuid          | PK                                                        |
| fornecedor_id | uuid          | FK → fornecedores, NOT NULL                               |
| segmento_id   | uuid          | FK → segmentos, NOT NULL                                  |
| usuario_id    | uuid          | FK → usuarios, NOT NULL — apenas auditoria de quem lançou |
| valor         | numeric(12,2) | NOT NULL, > 0                                             |
| data_compra   | **date**      | NOT NULL, não pode ser futura                             |
| com_nota      | boolean       | NOT NULL                                                  |
| numero_nota   | varchar       | nullable — só faz sentido quando `com_nota = true`        |
| observacao    | text          | nullable                                                  |
| criado_em     | timestamp     |                                                           |
| atualizado_em | timestamp     |                                                           |

**Índices:** `compras(data_compra)`, `compras(fornecedor_id)`, `compras(segmento_id)`.

### Três decisões de modelagem que precisam ser respeitadas

**1. `valor` é `numeric(12,2)`, jamais `float`/`real`/`double`.**
Ponto flutuante binário não representa `0,10` exatamente. Ao somar centenas de compras
num relatório, os totais viram `R$ 4.732,9799999`.

> ⚠️ **Gotcha do TypeORM:** colunas `decimal`/`numeric` são retornadas como **string** no
> JavaScript, não como number. Ou se usa um `transformer` na coluna, ou se trata a
> conversão explicitamente na camada de serviço. Nunca fazer `parseFloat` e somar em JS —
> a soma tem que acontecer no banco, via `SUM()`.

**2. `data_compra` é `DATE` (sem hora e sem fuso). `criado_em` é `TIMESTAMP`.**
São coisas diferentes: a compra pode ter sido feita dia 28 e lançada dia 2 do mês
seguinte. Os relatórios filtram por `data_compra`. Se `data_compra` fosse `TIMESTAMP` com
fuso, uma compra do dia 1º às 00:30 em Brasília (UTC-3) viraria dia 30 do mês anterior em
UTC e **sumiria do relatório do mês** — bug clássico e difícil de rastrear.

**3. O segmento fica na COMPRA, não no fornecedor.**
Um mesmo distribuidor pode vender mercearia numa semana e embalagem na outra. Amarrar o
segmento ao fornecedor perderia essa granularidade e quebraria o relatório por segmento.

---

## 4. Regras de negócio (decididas — não mudar sem avisar)

**4.1 — Nunca deletar fornecedor de verdade (soft delete).**
Fornecedor com compras lançadas não pode ser apagado: ou a FK recusa, ou o histórico se
perde e todos os relatórios passados mudam. Usar o campo `ativo`:

- `DELETE /fornecedores/:id` faz `UPDATE ... SET ativo = false`.
- Fornecedor inativo **não aparece** no dropdown de lançamento de compra.
- Fornecedor inativo **continua aparecendo** nos relatórios de períodos passados.
- Mesma lógica vale para `segmentos`.
  **4.2 — Modelo de acesso: uma padaria, vários usuários, dados compartilhados.**
  Todo usuário autenticado enxerga TODAS as compras, fornecedores e segmentos. O campo
  `usuario_id` em `compras` serve **apenas como auditoria** ("quem lançou isso"), nunca
  como filtro de visibilidade. Não implementar escopo por usuário.

**4.3 — Os dois relatórios são a MESMA query.**
Não criar dois endpoints. Ver seção 6.

**4.4 — Filtro com/sem nota fiscal nos relatórios.**
Além de agrupar, o relatório aceita filtrar por `comNota` (true / false / ambos) e deve
mostrar a divisão do total entre "com nota" e "sem nota". Para o dono da padaria, saber
quanto do gasto mensal está fora de nota é a informação mais relevante do sistema.

**4.5 — Segurança mínima do auth.**

- bcrypt com cost 10. Nunca texto puro, nunca MD5/SHA1.
- JWT com expiração.
- `.env` no `.gitignore`; commitar um `.env.example`.
- **O campo `senha_hash` nunca pode ser serializado na resposta da API.** Vazamento mais
  comum em projeto acadêmico. Usar `@Exclude()` do class-transformer ou um DTO de saída
  explícito.
  **4.6 — Migrations versionadas via TypeORM.**
  `synchronize: false` **sempre**, inclusive em desenvolvimento. Toda mudança de schema vira
  um arquivo de migration commitado. O professor precisa conseguir subir o banco com um
  comando.

**4.7 — Paginação na listagem de compras.**
Uma padaria lança facilmente 200 compras/mês. Sem paginação a tela trava na demonstração.
Padrão: `?page=1&limit=20`, retornando `{ data, total, page, limit, totalPages }`.

**4.8 — Formatação e entrada de valores em BRL.**

- Exibição: `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`.
- **Entrada: o usuário digita no formato brasileiro — `1.234,56`, com vírgula decimal.**
- A conversão para o formato numérico da API acontece **na borda** (no componente de
  input do frontend). A API sempre recebe e devolve número com ponto decimal.
- Nunca fazer o usuário digitar `1234.56`.
  **4.9 — Seed com dados realistas.**
  Script que popula o banco com:
- 1 usuário de teste (credenciais documentadas no README).
- ~8 fornecedores com nomes plausíveis de distribuidores de padaria.
- ~6 segmentos (Mercearia, Embalagem, Laticínios, Hortifruti, Bebidas, Limpeza).
- **3 meses de compras fictícias**, com distribuição realista: valores variados, mistura
  de com/sem nota, datas espalhadas pelos meses.
  Motivo: relatório vazio na apresentação é constrangedor, e ninguém quer cadastrar 50
  registros na frente da banca.

**4.10 — README com passo a passo.**
Instalação, variáveis de ambiente, como rodar migrations, como rodar o seed, como subir
api e web, e as **credenciais do usuário de teste**. Isso vale nota.

**4.11 — Validação com Zod, no backend mesmo já validando no front.**
Regras obrigatórias:

- `valor` > 0
- `data_compra` não pode ser futura
- `fornecedor_id` e `segmento_id` obrigatórios e existentes
- e-mail em formato válido e único no cadastro de usuário
  > ⚠️ NestJS usa `class-validator` por padrão. Como a decisão foi Zod, criar um
  > `ZodValidationPipe` customizado (ou usar `nestjs-zod`) e aplicá-lo nos controllers.
  > **Vantagem:** os mesmos schemas Zod podem ser compartilhados entre `/api` e `/web`
  > através de um pacote `/shared` no monorepo — evita divergência entre as validações.

---

## 5. Estrutura do monorepo

```
/
├── api/                    # NestJS
│   ├── src/
│   │   ├── auth/
│   │   ├── usuarios/
│   │   ├── fornecedores/
│   │   ├── segmentos/
│   │   ├── compras/
│   │   ├── relatorios/
│   │   ├── database/
│   │   │   ├── migrations/
│   │   │   └── seeds/
│   │   └── common/         # ZodValidationPipe, filtros, guards
│   └── .env.example
├── web/                    # React
│   └── src/
│       ├── pages/
│       ├── components/
│       ├── services/       # cliente HTTP
│       └── utils/          # formatação BRL, parsing de input
├── shared/                 # schemas Zod e tipos compartilhados
├── CONTEXT.md              # este arquivo
└── README.md
```

Cada módulo do Nest segue o padrão: `*.module.ts`, `*.controller.ts`, `*.service.ts`,
`*.entity.ts`, `dto/`.

---

## 6. Relatórios — um único endpoint

Os dois relatórios pedidos são a mesma consulta, variando apenas `GROUP BY` e `ORDER BY`:

1. **Total por fornecedor ou segmento no período filtrado.**
2. **Total gasto por fornecedor, ranqueado do maior para o menor.**

### Endpoint

```
GET /relatorios/compras
  ?agruparPor=fornecedor|segmento   (obrigatório)
  &dataInicio=YYYY-MM-DD            (obrigatório)
  &dataFim=YYYY-MM-DD               (obrigatório)
  &comNota=true|false               (opcional; ausente = ambos)
  &ordenarPor=valor|nome            (opcional; default: valor)
  &direcao=desc|asc                 (opcional; default: desc)
```

### Resposta

```json
{
  "periodo": { "inicio": "2026-05-01", "fim": "2026-05-31" },
  "itens": [
    {
      "id": "uuid",
      "nome": "Distribuidora São Jorge",
      "total": 12450.0,
      "totalComNota": 9800.0,
      "totalSemNota": 2650.0,
      "quantidadeCompras": 14,
      "percentualDoTotal": 31.2
    }
  ],
  "resumo": {
    "total": 39900.0,
    "totalComNota": 28100.0,
    "totalSemNota": 11800.0,
    "quantidadeCompras": 47
  }
}
```

Com `ordenarPor=valor&direcao=desc` você tem o relatório de ranking. Com
`agruparPor=segmento` você tem a visão por categoria. Um endpoint, dois relatórios.

**A agregação (`SUM`) tem que acontecer no banco**, via QueryBuilder do TypeORM. Não
buscar todas as compras e somar em JavaScript — além de lento, reintroduz o problema de
precisão decimal.

Filtro de datas **inclusivo nas duas pontas** (`data_compra BETWEEN :inicio AND :fim`).

---

## 7. Endpoints previstos

```
POST   /auth/registrar
POST   /auth/login
GET    /auth/perfil                 (autenticado)

GET    /usuarios                    (autenticado)
GET    /usuarios/:id
PATCH  /usuarios/:id
DELETE /usuarios/:id                (soft delete)

GET    /fornecedores                ?ativo=true&page=&limit=
POST   /fornecedores
GET    /fornecedores/:id
PATCH  /fornecedores/:id
DELETE /fornecedores/:id            (soft delete → ativo = false)

GET    /segmentos                   ?ativo=true
POST   /segmentos
PATCH  /segmentos/:id
DELETE /segmentos/:id               (soft delete)

GET    /compras                     ?page=&limit=&dataInicio=&dataFim=
                                    &fornecedorId=&segmentoId=&comNota=
POST   /compras
GET    /compras/:id
PATCH  /compras/:id
DELETE /compras/:id                 (hard delete — compra pode ser apagada de verdade)

GET    /relatorios/compras          (ver seção 6)
```

Todas as rotas exceto `/auth/registrar` e `/auth/login` exigem JWT.

---

## 8. Próximos passos (ordem sugerida de implementação)

1. **Scaffold do monorepo** — criar `/api` (Nest CLI), `/web` (Vite + React + TS),
   `/shared`. Configurar TypeScript paths e `.gitignore`.
2. **Conexão com o banco** — `docker-compose.yml` com Postgres para dev local;
   configuração do TypeORM com `synchronize: false`; `.env.example` com a variável de
   conexão do Neon documentada.
3. **Entities + primeira migration** — as 4 entities e a migration inicial com índices e
   constraints.
4. **Módulo de auth** — registro, login, bcrypt, JWT, guard. Garantir que `senha_hash`
   nunca sai na resposta.
5. **Schemas Zod em `/shared`** + `ZodValidationPipe` no Nest.
6. **CRUD de fornecedores e segmentos** — com soft delete via campo `ativo`.
7. **CRUD de compras** — com paginação e filtros.
8. **Endpoint de relatórios** — QueryBuilder com agregação no banco.
9. **Seed script** — 3 meses de dados realistas.
10. **Frontend** — login → layout → cadastros → tela de lançamento de compras →
    tela de relatórios.
11. **README** — instalação, migrations, seed, credenciais de teste.
12. **Dois testes unitários** no serviço de relatórios (agregação e filtro de período).
    Não precisa cobertura, precisa existir — professores valorizam.

---

## 9. Lembretes para quem for codar

- Não delete fornecedor/segmento fisicamente. Nunca.
- `numeric` no TypeORM volta como string. Trate isso.
- `data_compra` é `date`, sem hora, sem fuso.
- Some no banco, não em JavaScript.
- `synchronize: false` sempre.
- `senha_hash` nunca na resposta.
- Input de valor em pt-BR (vírgula); API em número com ponto.
- Valide no backend mesmo já tendo validado no front.
- Se algo parecer que está aumentando o escopo, pare e pergunte. É um projeto de
  faculdade — funcional vale mais que sofisticado.
