# Mussoi

Site da joalheria Mussoi (projeto `mussolie`): catálogo inspirado na Verragio, agendamento de visitas, checkout opcional por produto e um CMS próprio em `/admin`.

## Stack

| Camada         | Escolha                                                                                     |
| -------------- | ------------------------------------------------------------------------------------------- |
| Framework      | Next.js 16 (App Router, Cache Components, Partial Prefetching, React Compiler)              |
| UI             | React 19, Tailwind CSS 4 (tokens em `src/app/globals.css`), fontes Marcellus + Jost         |
| Banco          | Postgres via Drizzle ORM: **Neon** em produção, **PGlite** local em dev (sem instalar nada) |
| Auth do painel | Better Auth (e-mail e senha, papéis `admin` e `editor`)                                     |
| Imagens        | Vercel Blob (em dev, sem token, os uploads vão para `public/uploads`)                       |
| Validação      | Zod 4 em todas as Server Actions                                                            |
| Testes         | Vitest                                                                                      |

## Rodando localmente

```bash
pnpm install
cp .env.example .env.local       # ajuste ADMIN_EMAIL / ADMIN_PASSWORD / BETTER_AUTH_SECRET
pnpm dev                          # sobe o Postgres local (PGlite, porta 5433) + Next em http://localhost:3000
```

Na primeira vez, com o `pnpm dev` rodando, em outro terminal:

```bash
pnpm db:migrate
pnpm db:seed                      # catálogo de exemplo, páginas, lojas e o usuário admin do .env.local
```

O painel fica em http://localhost:3000/admin.

> O PGlite guarda os dados em `.data/pglite`. Encerre o `pnpm dev` com Ctrl+C (sem matar o processo à força) para não corromper a pasta. Se acontecer, apague `.data/pglite` e rode `db:migrate` e `db:seed` de novo.

### Scripts

| Script                                                       | O que faz                                                             |
| ------------------------------------------------------------ | --------------------------------------------------------------------- |
| `pnpm dev`                                                   | Postgres local + Next em modo dev                                     |
| `pnpm dev:next`                                              | Só o Next (quando o banco já está rodando ou é o Neon)                |
| `pnpm build` / `pnpm start`                                  | Build e servidor de produção (o build lê o banco para pré-renderizar) |
| `pnpm db:generate`                                           | Gera uma migration a partir de `src/server/db/schema`                 |
| `pnpm db:migrate`                                            | Aplica as migrations em `drizzle/`                                    |
| `pnpm db:seed`                                               | Popula o banco vazio (`--reset` recria catálogo e conteúdo)           |
| `pnpm db:studio`                                             | Drizzle Studio                                                        |
| `pnpm lint` / `pnpm typecheck` / `pnpm test` / `pnpm format` | Qualidade                                                             |

## Estrutura

```
src/
  app/(site)/          páginas públicas: home, [category], colecoes, produtos, p/[slug],
                       agendamento, concierge, lojas, busca, favoritos, sacola, checkout, pedido
  app/admin/           login e painel (layout com sidebar em (panel)/)
  components/brand/    logo e a estrela de quatro pontas
  components/site/     header com mega menu, home, catálogo, PDP, formulários
  components/admin/    controles do painel, editor rich text (Tiptap), galeria, editor da home
  lib/                 vocabulário do catálogo, formatação BRL, cálculo de frete/parcelas, validadores Zod
  server/db/           schema Drizzle, cliente (Neon ou node-postgres)
  server/queries/      leituras com "use cache" + cacheTag (o site)
  server/actions/      Server Actions: valida → checa permissão → grava → updateTag
  server/services/     pagamento (mock), e-mail (log), storage (Blob/local)
  proxy.ts             barra /admin sem sessão (a checagem real é feita em cada página e action)
scripts/               migrate, seed, Postgres local
```

### Como o conteúdo chega ao site

As páginas públicas leem dados por funções em `server/queries/*`, marcadas com `"use cache"` e `cacheTag`. Toda Server Action do painel chama `updateTag(...)` com as mesmas tags, então uma alteração publicada no admin aparece no site na próxima requisição, sem redeploy.

### Home editável

A home é uma lista de seções (`home_sections`) com tipo e dados em JSON, validados por `src/lib/validators/home.ts`: destaque principal (slides), carrossel de produtos, grades de categorias, banner, "O padrão Mussoi" e atendimento. No painel dá para editar, reordenar e ocultar cada seção.

### Venda on-line

Cada produto define se o preço aparece (`exibir` ou `sob_consulta`) e se vende on-line. O botão "Adicionar à sacola" só aparece quando o produto vende on-line, mostra o preço e a variação tem estoque. Anéis de noivado ficam, por padrão, só com "Agendar visita privada", como na Verragio.

O gateway é simulado (`src/server/services/payment/mock.ts`):

- **Pix** gera um código fictício. Na página do pedido há um botão "Simular pagamento do Pix".
- **Cartão** é aprovado com qualquer número, exceto `4000 0000 0000 0002`, que é recusado.

Para integrar um gateway real, implemente a interface `PaymentProvider` (`src/server/services/payment/types.ts`) e registre-a em `getPaymentProvider`. A escolha do gateway e as chaves já existem em Configurações → Pagamentos. E-mails transacionais seguem a mesma ideia em `src/server/services/email`.

## Deploy (Neon + Vercel)

O ambiente de validação que está no ar está descrito em [docs/deploy.md](Docs/deploy.md). O roteiro abaixo é o de um deploy novo.

1. **Neon**: crie um projeto em https://neon.tech (o plano gratuito atende) e copie a connection string (`postgresql://...neon.tech/...?sslmode=require`).
2. **Migrations e seed** apontando para o Neon (uma vez, da sua máquina):
   ```bash
   DATABASE_URL="postgresql://...neon.tech/..." pnpm db:migrate
   DATABASE_URL="postgresql://...neon.tech/..." ADMIN_EMAIL=... ADMIN_PASSWORD=... pnpm db:seed
   ```
3. **Vercel**: importe o repositório e configure as variáveis de ambiente:
   - `DATABASE_URL`: Neon.
   - `BETTER_AUTH_SECRET`: gere com `openssl rand -hex 32`.
   - `BETTER_AUTH_URL` e `NEXT_PUBLIC_SITE_URL`: a URL do site.
4. **Vercel Blob**: em Storage → Blob, crie um store e conecte-o ao projeto. Isso adiciona o `BLOB_READ_WRITE_TOKEN`, necessário para enviar imagens pelo painel em produção.

## Pendências conhecidas

- Logos em SVG: hoje são PNGs em `public/brand/`. Quando houver SVG, basta trocar os arquivos.
- As fotos do seed vêm do Unsplash (licença livre) e servem só de demonstração. Troque-as pelo painel.
- Integração real de pagamento, frete (Correios/transportadora) e e-mail (ex.: Resend).
- Endereços das lojas no seed são exemplos.
