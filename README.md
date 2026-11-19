# RS Malhatex — Landing Pages (Cloudflare Pages | Click-to-WhatsApp)

Landing pages da **RS Malhatex** estruturadas no modelo **Click-to-WhatsApp** com Cloudflare Pages (padrão **Lisboa & CO / V4**).

- **Número oficial de atendimento WhatsApp:** `+55 11 97507-3434` (`5511975073434`)
- **Produção:** `https://lp.rsmalhatex.com.br` (branch `main`)
- **Preview:** `https://<branch>.rs-malhatex-lps.pages.dev` (automático a cada branch/PR, com `noindex`)
- **Modelo:** 100% Click-to-WhatsApp (sem formulários, sem banco de dados, sem webhook central)

---

## 📁 Estrutura do Projeto

```text
rs-textil/
├── .gitignore                      ← Proteção de .wrangler, archive/ e temporários
├── package.json                    ← Scripts de desenvolvimento e deploy
├── README.md                       ← Documentação do projeto
├── wrangler.toml                   ← Configuração estática do Cloudflare Pages
├── archive/                        ← Fontes e imagens brutas originais (ignorado no git)
└── public/                         ← Diretório estático compilado (servido pela Cloudflare)
    ├── index.html                  ← Redirecionamento 302 para /atacado (com noindex)
    ├── 404.html                    ← Página 404 personalizada na identidade visual
    ├── _headers                    ← Regras de cache (30d imgs, 1d css/js) e cabeçalhos de segurança
    ├── _redirects                  ← Redirecionamentos estáticos e dinâmicos (/lp/:slug -> /:slug)
    ├── robots.txt                  ← Bloqueio de indexação para áreas internas
    ├── sitemap.xml                 ← Mapa do site com as LPs de produção
    ├── atacado/
    │   └── index.html              ← LP Principal completa (Tecidos, Malhas & Toalhas no Atacado)
    ├── confeccao/
    │   └── index.html              ← LP Nichada para Confecções e Marcas de Moda
    ├── brandbook/
    │   └── index.html              ← Brandbook Web Oficial da RS Malhatex (noindex)
    └── assets/
        ├── css/base.css            ← Design tokens oficiais (#FED903, Poppins, Montserrat)
        ├── js/tracking.js          ← dataLayer, UTMs, click_cta e click_whatsapp
        └── img/                    ← Imagens otimizadas em WebP (< 2 MB total no site)
```

---

## 🚀 Como Rodar Localmente

1. **Instalar dependências (Wrangler):**
   ```bash
   npm install
   ```

2. **Iniciar servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```
   Acesse no navegador: `http://localhost:8788/atacado` ou `http://localhost:8788/confeccao`

---

## ⚡ Deploy no Cloudflare Pages

### 1. Criar o Projeto no Cloudflare Pages
- No painel da Cloudflare: **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
- Conecte o repositório GitHub `LisboaCo/rs-malhatex-lps`
- **Branch de produção:** `main`
- **Build command:** *(deixar vazio — não há etapa de build)*
- **Build output directory:** `public`
- **Root directory:** `/`

*(Não é necessário configurar variáveis de ambiente nem banco D1, pois todas as conversões ocorrem diretamente via Click-to-WhatsApp).*

### 2. Domínio Personalizado
- Em **Custom domains**, adicione: `lp.rsmalhatex.com.br`

---

## 📊 Rastreamento & Métricas (Click-to-WhatsApp)

O script `tracking.js` está integrado em todas as páginas e realiza:
- Captura de parâmetros UTM (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`) e IDs de clique (`gclid`, `fbclid`).
- Disparo automático de evento `page_view` no `dataLayer`.
- Rastreamento de cliques em qualquer botão ou CTA (`click_cta`).
- Disparo do evento **`click_whatsapp`** no `dataLayer` em todos os cliques que abrem conversas com `5511975073434`, permitindo mensuração precisa de conversões no Google Tag Manager, Meta Pixel e Google Ads.
