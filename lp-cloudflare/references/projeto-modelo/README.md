# <cliente>-lps

Landing pages de <Cliente> no Cloudflare Pages (padrão Lisboa & CO / V4, skill `lp-cloudflare`).

- Produção: https://lp.<cliente>.com.br (branch `main`)
- Preview: cada branch gera `https://<branch>.<cliente>-lps.pages.dev` (noindex)
- Quem aprova deploy: <nome>

## Rodar local
```
npx wrangler d1 execute <cliente>-leads --local --file=schema.sql
npx wrangler pages dev public
```
Variáveis locais em `.dev.vars` (fora do git): `N8N_WEBHOOK_URL`, `REENVIO_TOKEN`.

## LP nova
1. Copie `modelo-lp/index.html` (da skill) para `public/<slug>/index.html` e preencha.
2. Imagens em `public/assets/img/<slug>/` (WebP, com versão mobile do hero).
3. Inclua a LP no `public/sitemap.xml`.
4. Branch `lp/<slug>` → push → aprovar no preview → merge na `main` (só com ok).

## Leads
Formulário → `/api/lead` → D1 (`leads`, status pendente) → webhook central → status enviado.
Reenvio: n8n chama `POST /api/lead/reenviar` com `Authorization: Bearer <REENVIO_TOKEN>` a cada 15 min.
