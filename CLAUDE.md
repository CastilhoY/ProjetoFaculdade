# CLAUDE.md — Sistema de Controle de Compras (Padaria)

Instrucoes operacionais para quem (ou o que) escreve codigo neste repositorio.

**Hierarquia de fontes de verdade:**

1. `CONTEXT.md` (raiz) — escopo, modelo de dados e regras de negocio. **Manda em tudo.**
   Se uma instrucao conflitar com o CONTEXT, avise antes de implementar.
2. `README.md` (raiz) — como rodar, migrations, comandos.
3. Este arquivo — convencoes de codigo, estrutura de pastas e identidade visual.

**Principio norteador (CONTEXT.md secao 1): simplicidade.** Projeto academico, nao ERP.
Entre duas abordagens, escolha a mais simples e legivel. Nao adicione camadas,
abstracoes, filas, cache, state manager ou dependencia nova sem pedir.

---

## 1. Estrutura do monorepo

npm workspaces. `npm install` roda **na raiz** e resolve os tres pacotes.

```
/
├── api/          NestJS + TypeORM + PostgreSQL   → o backend
├── web/          React + Vite + TypeScript       → o frontend
├── shared/       @padaria/shared                 → contrato entre os dois
├── CONTEXT.md    escopo e regras de negocio
├── README.md     setup e comandos
└── docker-compose.yml   Postgres local na porta 5433
```

### `api/` — NestJS

```
api/src/
├── <modulo>/           auth, usuarios, fornecedores, segmentos, compras, relatorios
│   ├── *.module.ts
│   ├── *.controller.ts
│   ├── *.service.ts
│   ├── *.entity.ts
│   └── dto/
├── common/             ZodValidationPipe, filtros, guards
├── database/
│   ├── data-source.ts
│   ├── migrations/
│   └── seeds/
└── main.ts
```

Um modulo por agregado, sempre com o quinteto acima. Nada de service com logica de dois
dominios.

### `web/` — React + Vite

```
web/src/
├── main.tsx                monta <App /> em #root
├── App.tsx                 raiz + "roteamento" por estado (ver secao 3)
├── pages/                  uma tela por arquivo — NAO sao rotas de arquivo
├── components/
│   ├── common/             primitivos reutilizaveis + index.ts (barril) — ver 2.2
│   ├── Layout.tsx          casca: sidebar + topo + conteudo
│   ├── Logo.tsx
│   └── Icone.tsx           icones em SVG inline, sem biblioteca
├── services/
│   ├── api.ts              `requisitar()`: fetch + base URL + token + erro legivel
│   └── auth.ts             login, cadastro, sessao no localStorage
├── mocks/dados.ts          dados falsos das telas de dados; saem quando a API entrar
├── utils/formato.ts        BRL, datas, iniciais
└── styles/
    ├── tokens.css          TODOS os tokens da identidade
    └── app.css             classes de componente
```

### `shared/` — o contrato

- `shared/src/tipos.ts` — tipos do dominio (`Fornecedor`, `Compra`, `ItemRelatorio`,
  `FiltroNota`, ...). Os schemas Zod entram aqui tambem (passo 5).
- `web/` le o **fonte** via alias no `vite.config.ts` + `paths` no `tsconfig.app.json`.
- `api/` le o **dist** via `node_modules/@padaria/shared` → precisa de
  `npm run build -w shared` depois de mexer.

---

## 2. Regras de ouro

### 2.1 Tipo de dominio mora em `shared/` — sempre

Qualquer tipo que atravesse a fronteira API↔front vive em `shared/src/tipos.ts`.

```ts
import type { Fornecedor, ItemRelatorio } from '@padaria/shared';
```

- **Nunca** redeclare `Fornecedor`, `Compra`, `Segmento`, `Usuario`, `ItemRelatorio` etc.
  dentro de `api/` ou `web/`. Se o tipo ja existe la, importe.
- Se um lado precisa de uma variacao, **derive**: `Omit<>`, `Pick<>`, `&`. Foi assim que
  `CompraMock` nasceu de `CompraListada` em `web/src/mocks/dados.ts`.
- Fica **fora** do shared: tipo puramente de UI (props de componente, estado local de
  tela) e tipo puramente de infra (opcoes do TypeORM, config do Nest).
- Mexeu no shared e vai subir a API? `npm run build -w shared` antes.

### 2.2 Nao criar componente que ja existe

**Antes de escrever qualquer botao, input, select, card, badge ou tabela: procure em
`web/src/components/`.** Um `grep -rn "export function" web/src/components/` resolve.

Ja existem em `components/common/`, todos importados pelo barril
(`import { Botao, Campo } from '../components/common'`):

| Componente | Arquivo | Para que serve |
| --- | --- | --- |
| `Botao` | `common/Botao.tsx` | variantes `primario`, `secundario`, `fantasma`, `perigo`; props `icone`, `bloco`, `pequeno` |
| `Card`, `CardCabecalho`, `CardCorpo` | `common/Card.tsx` | container padrao de secao |
| `Campo` | `common/Campo.tsx` | label + erro + dica em volta de um controle |
| `Entrada` | `common/Entrada.tsx` | `<input>` estilizado, com prop `erro` |
| `Seletor` | `common/Seletor.tsx` | `<select>` estilizado, com prop `erro` |
| `Opcoes` | `common/Opcoes.tsx` | alternador de 2–3 opcoes (usado no filtro com/sem nota) |
| `Indicador` | `common/Indicador.tsx` | numero grande com rotulo e nota (KPI) |
| `Selo` | `common/Selo.tsx` | badge, tons `sucesso` / `aviso` / `alerta` / `neutro` / `marca` |
| `SeloNota` | `common/Selo.tsx` | badge padrao de nota fiscal — **use este**, nunca remonte a mao |
| `Vazio` | `common/Vazio.tsx` | estado vazio de lista |
| `Icone` | `components/Icone.tsx` | icones SVG inline, nomes tipados em `NomeIcone` |
| `Logo` | `components/Logo.tsx` | marca |

Fluxo obrigatorio ao precisar de um elemento de UI:

1. **Existe?** Use.
2. **Existe mas falta uma variacao?** Estenda o componente com uma prop nova (foi assim
   que `Botao` ganhou `variante` e `pequeno`). Nao clone o arquivo.
3. **Nao existe e vai ser usado em mais de uma tela?** Crie em
   `web/src/components/common/<Nome>.tsx` e exporte por `components/common/index.ts`.
4. **Nao existe e e exclusivo de uma tela?** Pode ficar no arquivo da propria pagina,
   como funcao local nao exportada. Se um dia outra tela precisar, promova para `common/`
   no mesmo commit.

> `Layout`, `Logo` e `Icone` ficam um nivel acima, soltos em `components/`: nao sao
> primitivos reutilizaveis de formulario ou conteudo, sao pecas da casca da aplicacao.

### 2.3 Tela nao escreve CSS

- Nenhum componente escreve cor, fonte, espacamento, raio ou sombra "na mao".
  **Sempre `var(--token)`** de `styles/tokens.css`.
- `style={{ ... }}` inline so para o que e genuinamente dinamico (largura de barra de
  grafico, `--indicador-cor`). Nunca para tema.
- Estilo novo vira classe em `styles/app.css`, com a nomenclatura BEM ja usada:
  `.bloco`, `.bloco__elemento`, `.bloco--modificador`.
- Nada de Tailwind, CSS-in-JS, styled-components ou biblioteca de UI. A identidade e
  feita a mao de proposito.

### 2.4 Dinheiro e data passam por `utils/formato.ts`

- Exibir valor: `formatarBRL()` / `formatarNumero()`. Nunca `toFixed(2)` solto.
- Ler input do usuario: `mascararValorBR()` enquanto digita, `lerValorBR()` para
  converter. O usuario digita `1.234,56`; a API recebe `1234.56`.
- Exibir data: `formatarData()`. **Nunca** `new Date(iso)` para uma `data_compra` —
  `DATE` puro passado por `Date` traz UTC para a conversa e a compra do primeiro dia do
  mes vira o ultimo dia do mes anterior.
- `SUM` de dinheiro acontece **no banco**, nunca em JavaScript.

### 2.5 Nada de dependencia nova sem perguntar

Cada pacote a mais e uma coisa a mais para o professor instalar. Vale para o front (nao
ha router, nao ha lib de icone, nao ha lib de grafico — os graficos sao divs com largura
percentual) e para o back. Se achar que precisa, pergunte antes.

### 2.6 Tela nao chama `fetch` — chama `services/`

Nenhuma pagina fala com a API direto. Toda chamada passa por
`web/src/services/api.ts`, que resolve tres coisas de uma vez so: a base da URL (de
`VITE_API_URL`), o header `Authorization: Bearer`, e a traducao do erro da API numa
mensagem que da para mostrar na tela.

```ts
import { requisitar } from '../services/api';

const fornecedores = await requisitar<Fornecedor[]>('/fornecedores', { token: lerToken() });
```

- Erro vem sempre como `ErroApi`, com `status` e `message` ja legivel. A API fala em dois
  formatos de erro — `{ mensagem, erros[] }` do `ZodValidationPipe` e `{ message }` do
  Nest — e o `api.ts` normaliza os dois. Nao repita esse `if` na tela.
- Falha de rede (API fora do ar, CORS barrando) chega como `ErroApi` com `status: 0`.
- Um dominio novo ganha o seu proprio arquivo em `services/` (`fornecedores.ts`,
  `compras.ts`...), com funcoes que devolvem os tipos do `@padaria/shared`. Foi assim que
  `auth.ts` nasceu.
- **Valide no front com o schema Zod do `shared`** antes de enviar — o mesmo que a API vai
  rodar ao receber. E so para o usuario ver o erro sem esperar a ida ao servidor; quem
  manda continua sendo a API (CONTEXT.md 4.11).

O token da sessao mora no `localStorage`, sob a chave `padaria.token`, e quem mexe nele e
so o `services/auth.ts`.

---

## 3. Como o front navega hoje (importante)

**Nao ha Next.js e nao ha react-router.** `pages/` e so um nome de pasta; os arquivos la
sao componentes React comuns.

A navegacao inteira e `useState` em `web/src/App.tsx`:

- `usuario: Usuario | null` — `null` renderiza `<LoginPage>`, preenchido renderiza o
  `<Layout>`. Nao ha redirect: a tela de acesso e simplesmente o que aparece enquanto nao
  ha usuario. O tipo vem de `@padaria/shared`, e o mesmo que a API devolve.
- `conferindoSessao: boolean` — enquanto o token guardado nao foi validado contra
  `GET /auth/perfil`, nao da para saber qual tela e a certa; renderiza um "Carregando..."
  para a tela nao piscar do login para a aplicacao em quem ja estava logado.
- `rota: Rota` — o tipo `Rota` em `components/Layout.tsx` e a lista de rotas
  (`'compras' | 'fornecedores' | 'segmentos' | 'relatorios' | 'identidade'`). Uma
  sequencia de ternarios em `App.tsx` escolhe a pagina.
- Os botoes da sidebar chamam `aoNavegar(rota)`.

Consequencias: a URL nunca muda e o botao voltar do navegador nao funciona. **Isso e
conhecido e proposital** — as telas de dados ainda sao prototipo. O F5 ja NAO derruba mais
a sessao: o token fica no `localStorage` e e revalidado na API a cada abertura.

**Ao adicionar uma tela nova**, os quatro passos, sempre juntos:

1. Criar `pages/NovaPage.tsx`.
2. Acrescentar o valor em `type Rota` (`Layout.tsx`).
3. Acrescentar a entrada em `ITENS` e o titulo em `TITULOS` (`Layout.tsx`).
4. Acrescentar o ternario em `App.tsx`.

Trocar isso por `<BrowserRouter>` de verdade continua pendente no passo 10 — quando
acontecer, o `usuario` vira guard de rota e este bloco sai daqui. O que ja foi feito do
passo 10 e a autenticacao: login, cadastro e sessao chamam a API de verdade. As telas de
dados (compras, relatorios, cadastros) ainda leem `mocks/dados.ts`.

---

## 4. Identidade visual

Direcao: **padaria artesanal** — crosta de pao, ambar, creme. Tema **claro apenas**
(decisao do grupo). A pagina "Identidade visual" na sidebar (`pages/IdentidadePage.tsx`)
e a documentacao viva: componente novo aparece la.

Tudo mora em `web/src/styles/tokens.css`. **Mudar a marca = mudar so esse arquivo.**

### Cores

| Papel | Token | Valor | Uso |
| --- | --- | --- | --- |
| Primaria | `--cor-primaria` | `#b4571f` | botao principal, link, item ativo, marca |
| Primaria hover | `--cor-primaria-escura` | `#8f4318` | hover / pressionado |
| Acento | `--cor-acento` | `#e0a64a` | graficos, badges. **Nunca em texto pequeno** |
| Fundo | `--cor-fundo` | `#fdf9f3` | creme — **nunca branco puro** |
| Superficie | `--cor-superficie` | `#ffffff` | cards, tabelas, modais |
| Texto | `--cor-texto` | `#2b2118` | marrom quase preto, nunca `#000` |
| Texto suave | `--cor-texto-suave` | `#7a6a58` | rotulos, legendas, placeholder |
| Borda | `--cor-borda` | `#e8ddcd` | contorno de card, tabela e input |

**Par semantico mais importante do sistema:** com nota = **verde** (`--cor-sucesso`), sem
nota = **ambar/aviso** (`--cor-aviso`). Essa dupla e igual em toda a aplicacao — tabela,
grafico, badge, indicador. E a informacao que o dono da padaria mais quer ver
(CONTEXT.md 4.4). Nao inverta e nao troque por outra cor.

Graficos usam a serie fixa `--grafico-1` a `--grafico-6`, nessa ordem — ja testada em
contraste sobre o creme.

### Tipografia

- **Fraunces** (`--fonte-titulo`) — so em `h1`–`h4` e na marca. Serif com personalidade.
- **Inter** (`--fonte-texto`) — todo o resto. E tela de dados: legibilidade primeiro.
- Escala: `--texto-xs` (12px) a `--texto-3xl` (40px). Nao invente tamanho fora dela.
- Coluna de dinheiro usa `tabular-nums` para as casas decimais alinharem.

### Espacamento, forma e movimento

- Escala de 4px: `--esp-1` (4px) a `--esp-16` (64px). Nada de `margin: 13px`.
- Raios: `--raio-sm` / `--raio-md` / `--raio-lg` / `--raio-full`.
- Sombras sao **quentes** (tem marrom dentro) — `--sombra-sm/md/lg`. Cinza puro sobre
  creme fica sujo.
- Transicao unica: `--transicao` (150ms ease).
- Layout: `--largura-sidebar` 248px, `--altura-topo` 64px, `--largura-conteudo` 1180px.

### Acessibilidade minima

Foco visivel em tudo navegavel por teclado (`:focus-visible` global no `index.css`),
`aria-current` no item ativo do menu, `aria-pressed` no `Opcoes`. A banca pergunta. Nao
remova outline sem por outra indicacao de foco no lugar.

### Idioma

**Tudo em portugues** — nomes de arquivo, componente, prop, variavel, funcao, classe CSS
e comentario. `Botao`, `aoEntrar`, `formatarBRL`, `.card__cabecalho`. Nada de `Button`,
`onSubmit` proprio, `handleClick`.

> Os arquivos existentes escrevem comentarios **sem acentos** (`identidade visual`,
> `proposito`). Siga o padrao do arquivo que estiver editando.

---

## 5. Regras do backend que nao se negocia

Detalhamento em `CONTEXT.md`, secoes 3, 4 e 9. O resumo:

- `synchronize: false` **sempre**, inclusive em dev. Schema so muda por migration
  versionada e commitada junto com a entity.
- **Nunca** deletar fornecedor ou segmento de verdade — soft delete via `ativo`. Inativo
  some do dropdown, continua no relatorio historico. Compra pode ser deletada de verdade.
- `valor` e `numeric(12,2)`, jamais float. Coluna `numeric` volta como **string** no
  TypeORM — `compra.entity.ts` ja resolve com `transformer`; repita o padrao.
- `data_compra` e `date` (sem hora, sem fuso). `criado_em` e `timestamp`. Coisas
  diferentes, nao unifique.
- Agregacao (`SUM`) no banco, via QueryBuilder. Nunca buscar tudo e somar em JS.
- `senha_hash` **nunca** sai na resposta da API.
- Os dois relatorios sao **um endpoint so** (`GET /relatorios/compras`), variando
  `agruparPor` e `ordenarPor`.
- Validar com Zod **no backend mesmo ja validando no front**.
- Coluna `nullable` precisa de `type` explicito no `@Column`, e propriedade de entity usa
  `!` (`id!: string`).
- Listagem de compras e paginada: `?page=1&limit=20` →
  `{ data, total, page, limit, totalPages }`.

---

## 6. Comandos

```bash
npm install                     # na RAIZ — resolve api, web e shared
docker compose up -d            # Postgres local em localhost:5433

npm run dev:api                 # NestJS  -> http://localhost:3000
npm run dev:web                 # Vite    -> http://localhost:5173
npm run build -w shared         # obrigatorio depois de mexer em shared/, antes de subir a API

npm run migration:generate -w api -- src/database/migrations/NomeDaMigration
npm run migration:run -w api
npm run typeorm -w api -- migration:show   # [X] aplicada, [ ] pendente

npm run lint -w web             # oxlint
npm run lint -w api             # eslint --fix
```

Para mexer nas telas de dados (compras, relatorios, cadastros), `npm run dev:web` sozinho
basta: elas rodam com `mocks/dados.ts`, sem Docker e sem migrations.

**Para passar da tela de acesso voce precisa dos tres:** Docker, `npm run dev:api` e
`npm run dev:web`. O login e o cadastro chamam a API de verdade — sem ela, o formulario
responde "Nao foi possivel falar com o servidor".

**Depois de todo `git pull` que tocou entity ou migration: `npm run migration:run -w api`.**
Nada roda sozinho. O sintoma de esquecer e erro de coluna inexistente em runtime.

---

## 7. Antes de considerar uma tarefa pronta

- [ ] Nenhum tipo de dominio duplicado fora de `shared/`.
- [ ] Nenhum componente de UI duplicado — reusei o que ja existia.
- [ ] Nenhum valor de cor/fonte/espacamento escrito na mao; so `var(--token)`.
- [ ] Nomes e comentarios em portugues.
- [ ] Mexeu em entity? Migration gerada, SQL lido, commitada junto.
- [ ] Mexeu em `shared/`? `npm run build -w shared` roda sem erro.
- [ ] `npm run lint` limpo nos workspaces tocados.
- [ ] O escopo nao cresceu. Se pareceu que ia crescer, parei e perguntei.
