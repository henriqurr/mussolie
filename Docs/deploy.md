# Deploy de validação

Ambiente de teste na Vercel, com o mesmo catálogo e o mesmo usuário admin do `pnpm dev` local. Não usa domínio próprio e não está ligado ao Git: um push não publica sozinho.

## Onde está

|                   |                                                                                                                      |
| ----------------- | -------------------------------------------------------------------------------------------------------------------- |
| Site              | https://mussolie.vercel.app                                                                                          |
| Painel            | https://mussolie.vercel.app/admin                                                                                    |
| Projeto           | [henriqurrs-projects/mussolie](https://vercel.com/henriqurrs-projects/mussolie) (`prj_UX90lAXa4nuFydpT14rST5uyvHMG`) |
| Conta             | `henriqurr`, time `henriqurrs-projects`, plano Hobby                                                                 |
| Banco             | Neon `mussolie` (`fragrant-band-21648268`), org pessoal, região `aws-us-east-1`, Postgres 17, database `neondb`      |
| Imagens do painel | Blob store `mussolie` (`store_scEhrr1ldUsrZUuJ`), região `iad1`, acesso público                                      |

A proteção de login da Vercel está desligada, então a URL abre direto. O Hobby só executa Functions em `iad1`; o Neon ficou em US East para ficar ao lado delas.

O `book-viewer` continua no ar. A conta ainda tinha espaço para este projeto.

## Variáveis

Definidas em Production e Preview. Os valores ficam só na Vercel (e a connection string, no Neon). Não entram no git nem no `.env.local`.

| Variável                | Uso                                                                                                                    |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`          | Connection string do Neon. O app usa o driver HTTP (`@neondatabase/serverless`) quando o host termina em `.neon.tech`. |
| `BETTER_AUTH_SECRET`    | Segredo gerado só para este ambiente.                                                                                  |
| `BETTER_AUTH_URL`       | `https://mussolie.vercel.app`                                                                                          |
| `NEXT_PUBLIC_SITE_URL`  | `https://mussolie.vercel.app`. Entra no build (sitemap e SEO).                                                         |
| `BLOB_READ_WRITE_TOKEN` | Criado ao ligar o Blob ao projeto. Sem ele, o painel não envia imagens. As fotos do seed continuam no Unsplash.        |

O admin do seed é o `ADMIN_EMAIL` / `ADMIN_PASSWORD` do `.env.local` (`admin@mussoi.com.br`). A senha não está neste arquivo.

## Por que a ordem importa

As páginas públicas prerenderizam o catálogo (`"use cache"` em `src/server/queries/catalog.ts`). O build na Vercel lê o banco, então a migration e o seed rodam antes do primeiro deploy.

O `.env.local` continua apontando para o PGlite local. Os scripts carregam esse arquivo, mas não sobrescrevem uma `DATABASE_URL` já exportada no terminal:

```bash
# connection string só nesta sessão; não grave no .env.local
$env:DATABASE_URL = "postgresql://...neon.tech/neondb?sslmode=require"
pnpm db:migrate
pnpm db:seed
Remove-Item Env:DATABASE_URL
```

O seed aplicado neste ambiente: 8 categorias, 4 coleções, 24 produtos, 12 páginas e o usuário admin.

## Republicar

A pasta já está ligada ao projeto (`vercel link`). Da raiz:

```bash
pnpm dlx vercel@latest deploy --prod --yes --scope henriqurrs-projects
```

O [`.vercelignore`](../.vercelignore) vale no lugar do `.gitignore` no upload da CLI. Ele deixa de fora `node_modules`, `.next`, `.data`, `.env*`, `.vercel` e as pastas de skills (`.agents`, `.claude`, `.cursor`).

Se `BETTER_AUTH_URL` ou `NEXT_PUBLIC_SITE_URL` mudarem, atualize as variáveis e rode o deploy de novo. A URL pública é lida no build.

## Limite do Neon nesta conta

A org gratuita não deixa alterar o intervalo de suspensão. O compute foi criado com suspensão desligada (`suspend_timeout_seconds` 0), então não faz scale-to-zero. Acompanhe o uso do plano gratuito no console do Neon.
