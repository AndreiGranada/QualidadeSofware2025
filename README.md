# Restaurante API – Back-end

API REST em Node.js/Express com TypeScript, Prisma (MySQL) e validações com Zod. O projeto inclui automação de testes unitários e funcionais (E2E) com Jest + Supertest e preparação automática de ambiente de teste.

## Tecnologias
- Node.js + Express
- TypeScript
- Prisma (MySQL)
- Zod (validações)
- JWT (autenticação admin)
- Jest + ts-jest + Supertest (testes)

## Pré‑requisitos
- Node.js 18+ (recomendado LTS)
- MySQL disponível (local ou container)

## Configuração do ambiente
1) Instale dependências:

```powershell
npm ci
```

2) Crie o arquivo `.env` com as variáveis necessárias (exemplo mínimo):

```
DATABASE_URL="mysql://USER:PASS@localhost:3306/api_restaurante"
JWT_KEY=senhajwt
PORT=3001
```

3) (Opcional, para testes E2E) Crie `.env.test` apontando para um banco separado de teste:

```
DATABASE_URL="mysql://USER:PASS@localhost:3306/api_restaurante_test"
JWT_KEY=senhajwt
```

## Banco de dados
- Aplicar migrações (produção/dev):

```powershell
npx prisma migrate deploy
```

- Gerar/atualizar o Client após mudanças no schema:

```powershell
npx prisma generate
```

- Seed de administradores (cria SUPER_ADMIN padrão):

```powershell
npx ts-node scripts/criarAdminInicial.ts
```

Usuário padrão criado pelo seed (ambiente de teste):
- email: superadmin@restaurante.com
- senha: SuperAdmin123!

## Executando a API
- Ambiente de desenvolvimento (hot reload):

```powershell
npm run dev
```

A API sobe com o `index.ts`/`app.ts`. Endpoint de saúde:
- GET `/` → responde "API: Restaurante"

## Scripts de testes
O projeto possui automação separada para testes unitários (código-fonte) e E2E (sistema).

- Unitários (pastas `__tests__/unit` e `__tests__/unitario`):
```powershell
npm run test:unit
npm run test:unit:watch
npm run test:unit:coverage
```

- E2E (pasta `__tests__/e2e`):
```powershell
npm run test:e2e
npm run test:e2e:watch
npm run test:e2e:coverage
```

Observações importantes sobre E2E:
- Antes de rodar os testes E2E, o script `pretest:e2e` executa automaticamente:
  - `prisma migrate deploy` usando `.env.test`
  - seed `scripts/criarAdminInicial.ts` usando `.env.test`
- Alguns testes mockam serviços externos (ex.: nodemailer) para garantir estabilidade.

## Estrutura relevante
```
app.ts
index.ts
routes/
  *.ts
routes/middlewares/
  verificaTokenAdmin.ts
scripts/
  criarAdminInicial.ts
__tests__/
  health.test.ts
  e2e/
    admin.pratos.crud.test.ts
    admins.mocked.test.ts
    admins.real.test.ts
    auth.admin.mocked.test.ts
    auth.admin.test.ts
    avaliacoes.flow.test.ts
    clientes.test.ts
    fotos.test.ts
    pratos.public.mocked.test.ts
    pratos.public.test.ts
    seguranca.admin.test.ts
  unitario/
    adminPratos.schema.test.ts
    avaliacoes.schema.test.ts
    clientes.senha.test.ts
    middlewares.verificaTokenAdmin.test.ts
    pratos.schema.test.ts
```

## Documentação de testes
O plano consolidado de testes (cenários unitários e E2E, dados e execução) está no arquivo:
- `PlanoDeTestes.md`

## Dicas e solução de problemas
- Se os E2E falharem por falta de tabelas, verifique se `.env.test` está correto e rode:
  - `npx prisma migrate deploy` com `.env.test`
  - `npx ts-node scripts/criarAdminInicial.ts`
- Para reduzir verbosidade dos testes, você pode condicionar o middleware de logging no `app.ts` ao `NODE_ENV !== 'test'`.
- Em Windows PowerShell, ao encadear comandos, use `;`.

## Licença
Uso acadêmico/didático.