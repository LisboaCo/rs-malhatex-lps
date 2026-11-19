# RS Malhatex — Landing Pages (Cloudflare Pages)

Landing pages da **RS Malhatex** estruturadas no padrão oficial **Lisboa & CO / V4** (skill `lp-cloudflare`).

- **Produção:** `https://lp.rsmalhatex.com.br` (branch `main`)
- **Preview:** `https://<branch>.rs-malhatex-lps.pages.dev` (automático a cada branch/pull request, com `noindex`)
- **Quem aprova deploy:** Usuário / Coordenação Lisboa & CO

---

## 📁 Estrutura do Projeto

```text
rs-textil/
├── public/                         ← Arquivos estáticos servidos pelo Cloudflare Pages
│   ├── index.html                  ← Redirecionamento 302 para /atacado (noindex)
│   ├── atacado/index.html          ← LP Completa (Tecidos, Malhas & Toalhas no Atacado)
│   ├── confeccao/index.html        ← LP Especializada para Confecções e Marcas de Moda
│   ├── brandbook/index.html        ← Guia Oficial de Identidade Visual Web (noindex)
│   ├── obrigado/index.html         ← Página de Agradecimento pós-conversão (noindex)
│   ├── 404.html                    ← Página de erro 404 personalizada
│   ├── _headers                    ← Regras de cache e cabeçalhos de segurança
│   ├── _redirects                  ← Redirecionamentos 301/302 (/lp/:slug -> /:slug)
│   ├── robots.txt                  ← Diretrizes de indexação para buscadores
│   ├── sitemap.xml                 ← Mapa do site com as LPs de produção
│   └── assets/
│       ├── css/base.css            ← Design tokens oficiais RS Malhatex (Amarelo #FED903, Preto, Dark)
│       ├── js/tracking.js          ← Rastreamento automático (dataLayer, UTMs, gclid, fbclid, CTAs)
│       ├── js/lead-form.js         ← Submissão assíncrona do formulário com fallback
│       └── img/                    ← Imagens otimizadas em WebP (< 2 MB total no site)
├── functions/api/lead/
│   ├── index.js                    ← POST /api/lead: valida, grava no D1 e encaminha ao webhook
│   └── reenviar.js                 ← POST /api/lead/reenviar: reenvio com Bearer token
├── lib/
│   └── envio.js                    ← Despacho seguro de webhook para n8n/CRM
├── schema.sql                      ← Tabela D1 de backup dos leads
├── wrangler.toml                   ← Configuração do Cloudflare Pages e binding D1
├── package.json                    ← Scripts de desenvolvimento e deploy
└── README.md                       ← Documentação do projeto
```

---

## 🚀 Como Rodar Localmente

1. **Instalar dependências (Wrangler):**
   ```bash
   npm install
   ```

2. **Inicializar o banco D1 local:**
   ```bash
   npm run d1:local
   ```

3. **Configurar variáveis locais (opcional):**
   Crie um arquivo `.dev.vars` (já no `.gitignore`):
   ```env
   N8N_WEBHOOK_URL="https://seu-n8n.com/webhook/..."
   REENVIO_TOKEN="seu-token-secreto"
   ```

4. **Iniciar o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```
   Acesse no navegador: `http://localhost:8788/atacado`

---

## ⚡ Setup Inicial no Cloudflare (Passo a Passo)

### 1. Criar o Projeto no Cloudflare Pages
- Vá em **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
- Conecte o repositório GitHub `rs-malhatex-lps` (ou `rs-textil`)
- **Branch de produção:** `main`
- **Build command:** *(deixar vazio)*
- **Build output directory:** `public`

### 2. Criar e Vincular o Banco D1
Execute no terminal:
```bash
npx wrangler d1 create rs-malhatex-leads
```
Copie o `database_id` devolvido e atualize no `wrangler.toml`:
```toml
[[d1_databases]]
binding = "DB"
database_name = "rs-malhatex-leads"
database_id = "<UUID_DO_SEU_BANCO>"
```
Aplique a tabela no banco remoto:
```bash
npm run d1:remote
```

### 3. Configurar Segredos no Cloudflare Pages
No Cloudflare Dashboard (**Settings** → **Variables and Secrets**) ou via CLI:
```bash
npx wrangler pages secret put N8N_WEBHOOK_URL --project-name rs-malhatex-lps
npx wrangler pages secret put REENVIO_TOKEN --project-name rs-malhatex-lps
```

### 4. Domínio Personalizado
- No painel da Cloudflare Pages, vá em **Custom domains** → Adicionar `lp.rsmalhatex.com.br` (CNAME automático).
- *Lembre-se: apontar domínio e tráfego somente após validação e aprovação do cliente!*

---

## 📊 Fluxo de Leads & Rastreamento

1. O cliente acessa `/atacado` ou `/confeccao` (com UTMs da campanha).
2. O script `tracking.js` captura as UTMs na sessão e registra eventos no `dataLayer`.
3. Ao preencher o formulário:
   - Gera um `event_id` único via UUID.
   - Envia via `POST /api/lead`.
   - A Cloudflare Pages Function salva imediatamente no **Cloudflare D1** (`status: 'pendente'`).
   - Encaminha assincronamente ao webhook central do n8n / CRM (`N8N_WEBHOOK_URL`).
   - Ao receber confirmação 200 do webhook, atualiza o D1 para `status: 'enviado'`.
   - Se o webhook falhar, o lead permanece salvo no D1 para o cron de reenvio automático via `/api/lead/reenviar`.
4. O cliente é redirecionado para `/obrigado/` ou recebe a confirmação na tela.
