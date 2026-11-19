---
name: lp-cloudflare
description: >
  Cria, edita e publica landing pages de clientes da Lisboa & CO / V4 no Cloudflare Pages: um projeto por cliente, uma
  pasta por LP (/slug), HTML/CSS/JS sem framework, com SEO, velocidade, responsividade, acessibilidade e tracking
  obrigatórios, formulário que grava o lead (Pages Function + D1) antes de repassar ao webhook central, e deploy com
  preview para aprovação. Também cobre a migração de LPs do Flask/EasyPanel para o Cloudflare. Use em toda tarefa de
  landing page, LP, página de captura, página de obrigado ou migração de LP.
---

# Landing pages no Cloudflare Pages

Padrão novo de LP da agência (substitui o Flask + Docker no EasyPanel). Mantém as regras obrigatórias do padrão
anterior — um projeto por cliente, LPs por slug, SEO, performance e tracking embutidos, sem build tools — e passa a
publicar direto no Cloudflare.

## Regra zero — consultar o contexto antes de agir

Antes de criar, editar ou publicar uma LP:
1. Leia o `context.md` do cliente (público, oferta, marca, diretrizes de campanha, claims permitidos, provas) e o
   `pos-reuniao.config.md` (projeto Cloudflare, domínio, LPs aprovadas como referência, destino dos leads).
2. Confira: a LP não contradiz uma decisão registrada (ex.: "sem WhatsApp nas LPs", "só fotos autorizadas"); os números
   e claims têm fonte no contexto; o destino do lead é o CRM certo da vertical.
3. Mostre uma linha **"Checagem de contexto:"** com o que conferiu. Conflito: pare e pergunte.

Publicar em produção, trocar DNS ou apontar campanha para a LP: **só com "ok" explícito** do usuário.

## Estrutura do projeto (um por cliente)

```
<cliente>-lps/
├─ public/                         ← tudo que vai para o ar
│  ├─ index.html                   ← home curta ou redirecionamento (noindex)
│  ├─ <slug>/index.html            ← cada LP, servida em /<slug>
│  ├─ obrigado/<slug>/index.html   ← página de obrigado (noindex), quando houver
│  ├─ assets/css/base.css          ← tokens do design system do cliente + componentes comuns
│  ├─ assets/js/tracking.js        ← page_view, click_cta, form_submit, UTMs (obrigatório)
│  ├─ assets/js/lead-form.js       ← envio padrão do formulário (obrigatório se houver form)
│  ├─ assets/img/<slug>/…          ← imagens da LP (WebP/AVIF)
│  ├─ _headers  _redirects  robots.txt  sitemap.xml  404.html
├─ functions/api/lead/index.js     ← POST /api/lead: grava no D1 e repassa ao webhook central
├─ functions/api/lead/reenviar.js  ← POST /api/lead/reenviar (token): reenvia pendentes, limpa antigos
├─ lib/envio.js                    ← envio ao webhook (usado pelas duas funções)
├─ schema.sql                      ← tabela de backup dos leads
├─ wrangler.toml                   ← nome do projeto, pasta de saída, banco D1
└─ README.md                       ← como rodar, publicar e quem aprova
```

Os arquivos-modelo estão em `references/projeto-modelo/` (copie a pasta e troque os `<marcadores>`). A página-base de
LP é `references/projeto-modelo/modelo-lp/index.html`: fica fora de `public/` para o modelo não ir para o ar.

Regras de estrutura:
- **URL padrão `/<slug>`** (pasta `public/<slug>/index.html`). O `_redirects` mantém `/lp/<slug>` funcionando (301).
- **Uma LP = uma pasta.** Não gere páginas por JavaScript, não use framework nem etapa de build (sem React, Vite, Next).
- CSS: `base.css` compartilhado + CSS crítico da dobra inline no `<head>` da LP. JS: só `tracking.js`, `lead-form.js` e o
  que a LP precisar de interação, tudo com `defer`.
- Segredos (URL do webhook, tokens) **só** em variáveis do projeto no Cloudflare, nunca no código.

## Requisitos obrigatórios de cada LP

### SEO
- Um único `<h1>`; hierarquia `<h2>`/`<h3>` em ordem.
- `<title>` até ~60 caracteres e `meta description` até ~155, escritos para a intenção de busca e diferentes entre LPs.
- `<link rel="canonical">` com a URL de produção; Open Graph (`og:title`, `og:description`, `og:image` 1200×630,
  `og:url`, `og:type`) e `twitter:card`.
- `lang="pt-BR"`; `sitemap.xml` com as LPs de produção; `robots.txt`; obrigado e previews com `noindex`.
- Dados estruturados (JSON-LD `Organization` ou `LocalBusiness`) quando fizer sentido para o cliente.

### Velocidade (meta: Lighthouse mobile ≥ 90; LCP < 2,5 s; CLS < 0,1; INP < 200 ms)
- Imagens em WebP (ou AVIF) com `width` e `height`, `srcset` para celular, `loading="lazy"` fora da dobra; imagem do
  hero com `fetchpriority="high"` e `<link rel="preload">`.
- Fontes: no máximo 2 famílias; `preconnect` + `display=swap`, ou arquivos `woff2` locais.
- Sem bibliotecas pesadas; scripts com `defer`; vídeo só carrega no clique (fachada com miniatura).
- Página inteira (sem imagens) idealmente < 100 KB.

### Responsividade
- Mobile-first; conferir em 375, 768 e 1440 px; nenhuma rolagem horizontal.
- Alvos de toque ≥ 44 px; CTA visível na primeira dobra do celular; CTA fixo no rodapé do celular quando a LP for longa.

### Acessibilidade (WCAG 2.1 AA)
- Contraste ≥ 4,5:1 no texto (3:1 em texto grande).
- Todo campo com `<label>`; erros do formulário em `aria-live`; foco visível; navegação por teclado.
- `alt` descritivo nas imagens de conteúdo (`alt=""` nas decorativas); landmarks (`header`, `main`, `footer`); link
  "pular para o conteúdo".
- `prefers-reduced-motion` respeitado nas animações.

### Tracking
- `tracking.js` em toda LP (nunca remover): `page_view` ao carregar, `click_cta` em todo elemento com `data-cta`,
  `form_submit` no envio, UTMs e `gclid`/`fbclid` guardados na sessão e enviados com o lead.
- Container do GTM (ou pixel) do cliente no `<head>`, ID vindo do config.

### Formulário e leads
- `<form data-lead-form="<lp_id>">` com `lead-form.js`: gera `event_id` único por envio, junta UTMs e página, envia para
  `/api/lead` (mesmo domínio).
- A função grava o lead no **D1** (status `pendente`) **antes** de repassar ao webhook central (variável
  `N8N_WEBHOOK_URL`) e marca `enviado` quando o webhook responde 200. Se o webhook falhar, o lead fica guardado e o
  `/api/lead/reenviar` (chamado de tempos em tempos pelo n8n, com token) tenta de novo. O mesmo `event_id` nunca
  duplica.
- Consentimento LGPD obrigatório (checkbox com link para a política). Campo isca (`website`) contra robôs; Turnstile se
  houver spam.
- Erro de envio: mensagem clara e o formulário continua preenchido. **Sem WhatsApp como saída**, salvo se o config do
  cliente pedir.
- Sem rota que liste leads. Leads enviados são apagados do D1 depois de 90 dias.

### Conteúdo
- Blocos: headline → problema → solução → prova → oferta/CTA → FAQ → CTA final.
- Claims e números só com fonte no contexto; termos financeiros com rigor (faturamento ≠ lucro).
- Estilo consistente entre as LPs do cliente: use as LPs aprovadas (config) como referência.

## Fluxo de trabalho

1. **LP nova:** entregue primeiro **plano, copy, wireframe e direção visual** e espere o ok. Depois construa.
2. **Construir:** copie `modelo-lp/index.html` para `public/<slug>/index.html`, preencha, acrescente as imagens otimizadas em
   `public/assets/img/<slug>/` e inclua a LP no `sitemap.xml`.
3. **Testar local:** `npx wrangler pages dev public` (sobe as páginas e as funções; o D1 local precisa do
   `schema.sql`: `npx wrangler d1 execute <banco> --local --file=schema.sql`). Conferir no navegador embutido em 375 px e
   desktop, enviar um lead de teste e ver a linha no D1 local.
4. **Preview para aprovação:** commit numa branch (ex.: `lp/<slug>`) e push. O Cloudflare gera uma URL de preview
   (`<branch>.<projeto>.pages.dev`) com `noindex`. Mande essa URL para aprovação do cliente.
5. **Produção (só com ok):** merge na `main` → o Cloudflare publica. Confira a URL de produção, os eventos no GTM e um
   lead de teste chegando ao CRM ("TESTE V4", combinado com o comercial).
6. Se a LP for destino de campanha, lembre a troca da URL final nos anúncios (sem executar sem ok).

## Configurar um cliente no Cloudflare (uma vez)

1. Repositório `<cliente>-lps` no GitHub da agência, com a estrutura acima.
2. Cloudflare → Workers & Pages → Create → Pages → conectar o repositório; branch de produção `main`; build command
   vazio; output directory `public`.
3. Banco: `npx wrangler d1 create <cliente>-leads` → copie o `database_id` para o `wrangler.toml` →
   `npx wrangler d1 execute <cliente>-leads --remote --file=schema.sql`. Confira o binding `DB` no projeto.
4. Variáveis (Settings → Variables and Secrets, como **secret**): `N8N_WEBHOOK_URL` e `REENVIO_TOKEN`. Também dá por
   linha de comando: `npx wrangler pages secret put N8N_WEBHOOK_URL --project-name <cliente>-lps`.
5. Domínio: Custom domains → `lp.<cliente>.com.br` (CNAME). Trocar o DNS só com ok e depois do preview aprovado.
6. n8n: um agendamento a cada 15 min chamando `POST https://lp.<cliente>.com.br/api/lead/reenviar` com
   `Authorization: Bearer <REENVIO_TOKEN>`; alerta se `pendentes` > 0 por mais de 30 min.
7. Anote no `pos-reuniao.config.md`: repositório, projeto Cloudflare, domínio, quem aprova o deploy.

## Migrar uma LP do Flask/EasyPanel

1. `templates/<slug>.html` → `public/<slug>/index.html`; `static/` → `public/assets/`.
2. Troque o Jinja (`{{ url_for(...) }}`, `{% %}`) por caminhos relativos e HTML fixo.
3. Troque o envio do formulário (webhooks diretos para Make/n8n) por `lead-form.js` → `/api/lead`. O lead passa a ter
   backup no D1 e um caminho só.
4. Mantenha a URL: mesma slug; `_redirects` para caminhos antigos que mudaram.
5. Valide no preview (visual, formulário, tracking, velocidade) lado a lado com a LP antiga.
6. Virada (com ok): domínio no Cloudflare. Mantenha o EasyPanel no ar por 30 dias para voltar atrás.

## Checklist antes de pedir o ok de produção

- [ ] Checagem de contexto feita e mostrada
- [ ] Um `<h1>`, title, description, canonical, OG com imagem, sitemap atualizado
- [ ] Lighthouse mobile ≥ 90 (desempenho, acessibilidade, boas práticas, SEO)
- [ ] 375 / 768 / 1440 px sem quebra; CTA na primeira dobra do celular
- [ ] Contraste, labels, alt, foco visível, teclado
- [ ] `page_view`, `click_cta`, `form_submit` disparando; UTMs indo com o lead
- [ ] Lead de teste: linha no D1, chegada no webhook/CRM, mensagem de sucesso; erro simulado mantém o formulário
- [ ] Nenhum segredo no código; `noindex` em obrigado e preview
