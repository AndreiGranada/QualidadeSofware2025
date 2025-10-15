# Plano de Testes – Restaurante API

Este documento descreve o plano de testes da API, cobrindo testes unitários (código-fonte isolado) e testes funcionais em nível de sistema (E2E) executados com Jest + ts-jest + Supertest. Inclui cenários (caminho feliz, alternativos e entradas inválidas), dados/ambiente de teste, e como executar.

## Objetivos
- Validar regras de negócio e validações (unit).
- Validar o funcionamento ponta a ponta da aplicação (E2E), incluindo autenticação, CRUDs e fluxos críticos.
- Garantir reprodutibilidade via `.env.test`, migrações Prisma e seed automatizado.

## Ambiente de Teste
- Framework: Jest + ts-jest + Supertest
- Banco de dados de teste: MySQL – DATABASE_URL definido em `.env.test` (ex.: `api_restaurante_test`).
- Migrações: Prisma Migrate (`prisma migrate deploy`).
- Seed: script `scripts/criarAdminInicial.ts` para criar SUPER_ADMIN e, quando aplicável, MODERADOR.
- Mocks externos: nodemailer (mock em E2E de avaliações) e, quando necessário, Cloudinary (não exigido pelos testes atuais).

## Estrutura dos Testes
- Testes unitários: `__tests__/unit` e `__tests__/unitario`
  - `middlewares.verificaTokenAdmin.test.ts` – autenticação/autorização JWT e níveis de admin
  - `clientes.senha.test.ts` – regras de força de senha (mínimo de 8, classes de caracteres)
  - `pratos.schema.test.ts` – validações Zod de pratos (tipo, limites de nome, pessoas, preço, URL)
  - `adminPratos.schema.test.ts` – validações Zod específicas para rotas admin de pratos (valores válidos/ inválidos/extremos)
  - `avaliacoes.schema.test.ts` – validação do schema de avaliações (tamanhos e tipos)
- Testes E2E: `__tests__/e2e`
  - Saúde da API: `__tests__/health.test.ts`
  - Segurança admin: `seguranca.admin.test.ts` (401 sem token em /admins)
  - Admin login (mock/real): `auth.admin.mocked.test.ts`, `auth.admin.test.ts`
  - Admins (mock/real): `admins.mocked.test.ts`, `admins.real.test.ts`
  - Pratos públicos (mock/real): `pratos.public.mocked.test.ts`, `pratos.public.test.ts`
  - Upload fotos (validação): `fotos.test.ts` (400 sem arquivo)
  - Admin Pratos CRUD: `admin.pratos.crud.test.ts` (POST/PUT/DELETE; sem token 401; payload inválido 400; 404 quando não existe)
  - Fluxo de Avaliações (com mock de email): `avaliacoes.flow.test.ts`
    - Admin cria prato → Cliente cria cliente → Cliente avalia → Admin lista → Admin responde (PATCH) → Admin exclui (DELETE)

## Escopo e Cenários

### Unitários (código isolado)
- Middlewares (JWT):
  - Sem token → 401
  - Token inválido/expirado → 401
  - Token válido → next()
  - Verificação de nível: negar quando nível insuficiente; permitir quando adequado
- Regras de senha (clientes):
  - Reprovar senha curta, sem minúsculas/maiúsculas/números/símbolos
  - Aceitar senha forte
- Schemas Zod (pratos/adminPratos/avaliações):
  - Campos obrigatórios/formatos (enum `Tipo`, URL válida)
  - Limites: nome (3–50), num_pessoas (1–10), preço (0.01–1000)
  - Comentário de avaliação com mínimo de 10 caracteres

### E2E (sistema)
- Autenticação e Segurança:
  - Login admin (vazio, inválido, válido)
  - Bloqueio de rotas admin sem token (401)
- Pratos (público):
  - GET /pratos, GET /pratos/pesquisa/:termo (texto/número)
- Admin Pratos (CRUD):
  - POST /admin/pratos (401 sem token; 400 inválido; 201 válido)
  - PUT /admin/pratos/:id (200 atualização; 404 inexistente)
  - DELETE /admin/pratos/:id (200 remoção; 404 inexistente)
- Avaliações (cliente + admin):
  - Cliente cria cliente
  - Admin cria prato
  - Cliente cria avaliação (POST /avaliacoes)
  - Admin lista /admin/avaliacoes
  - Admin responde PATCH /admin/avaliacoes/:id/responder (mock nodemailer)
  - Admin exclui DELETE /admin/avaliacoes/:id
- Upload de fotos:
  - POST /fotos sem arquivo → 400

## Dados e Preparação
- `.env.test` com DATABASE_URL de teste e variáveis JWT (ex.: `JWT_KEY=senhajwt`).
- Migrações aplicadas automaticamente antes dos E2E: `npm run test:e2e` executa `prisma migrate deploy` no contexto do `.env.test`.
- Seed automático antes dos E2E: cria SUPER_ADMIN (e MODERADOR, se aplicável).
- Cada teste E2E usa dados isolados (e.g., emails com timestamp) para evitar colisões.

## Como Executar
- Unitários:
  - `npm run test:unit` (inclui `__tests__/unit` e `__tests__/unitario`)
  - `npm run test:unit:watch` | `npm run test:unit:coverage`
- E2E:
  - `npm run test:e2e` (aplica migrações + seed com `.env.test` antes de rodar)
  - `npm run test:e2e:watch` | `npm run test:e2e:coverage`

## Critérios de Aceite
- Todos os testes (unit e E2E) devem passar localmente sem passos manuais além dos scripts descritos.
- E2E devem ser idempotentes e independentes entre si (sem dependência de ordem de execução, quando possível).
- Operações destrutivas devem ser realizadas no banco de teste definido por `.env.test`.
