# 🚀 DEPLOY & DEPLOYMENT GUIDE

## Preparação Pré-Deploy

### 1. Verificar Build
```bash
npm run build
# Deve completar sem erros
# Produção final em /dist/
```

### 2. Testar Produção Localmente
```bash
npm run preview
# Abre em http://localhost:4173
```

### 3. Validar Variáveis de Ambiente
Certifique-se que `VITE_GEMINI_API_KEY` está correto em:
- ✅ `.env.local` (local)
- ✅ Dashboard da plataforma de deploy (produção)

---

## 🌐 Opções de Deploy

### A. VERCEL (Recomendado)

**Pros:** Suporte perfeito para Vite, HTTPS grátis, CI/CD automático

#### Passo 1: Instalar CLI
```bash
npm install -g vercel
```

#### Passo 2: Deploy
```bash
vercel deploy
# Segue as instruções interativas
```

#### Passo 3: Configurar Secrets
No dashboard do Vercel:
1. Acesse projeto → Settings → Environment Variables
2. Adicione `VITE_GEMINI_API_KEY` com sua chave
3. Redeploy automático

```bash
vercel env add VITE_GEMINI_API_KEY
# Insira sua chave
```

#### Passo 4: Verificar Deploy
```bash
vercel ls
# Mostra últimos deploys
```

**URL Final:** `https://seu-projeto.vercel.app`

---

### B. NETLIFY

**Pros:** Integração Git automática, builds paralelos

#### Passo 1: Conectar Git (GitHub/GitLab/Bitbucket)
1. Faça push do código para repositório
2. Vá para [netlify.com](https://netlify.com)
3. Clique "New site from Git"
4. Selecione repositório

#### Passo 2: Configurar Build
```
Build command: npm run build
Publish directory: dist
```

#### Passo 3: Adicionar Variáveis
Dashboard → Site settings → Build & deploy → Environment
```
Variable: VITE_GEMINI_API_KEY
Value: sua_chave_aqui
```

#### Passo 4: Deploy
Clique "Deploy site"

**URL Final:** `https://seu-site.netlify.app`

---

### C. GITHUB PAGES

**Pros:** Grátis, integrado com GitHub

#### Passo 1: Configurar vite.config.js
```javascript
export default defineConfig({
  base: '/seu-repo-name/',
  plugins: [react()],
})
```

#### Passo 2: Adicionar GitHub Action
`.github/workflows/deploy.yml`:
```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm install
      - run: npm run build
      - uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

#### Passo 3: Configurar Secrets
GitHub → Settings → Secrets and variables → Actions
```
VITE_GEMINI_API_KEY = sua_chave_aqui
```

**URL Final:** `https://seu-usuario.github.io/seu-repo/`

---

### D. DOCKER (Self-Hosted)

#### Dockerfile
```dockerfile
# Build stage
FROM node:18-alpine as builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG VITE_GEMINI_API_KEY
ENV VITE_GEMINI_API_KEY=$VITE_GEMINI_API_KEY
RUN npm run build

# Production stage
FROM node:18-alpine
RUN npm install -g serve
WORKDIR /app
COPY --from=builder /app/dist ./dist
EXPOSE 3000
CMD ["serve", "-s", "dist", "-l", "3000"]
```

#### Build & Run
```bash
docker build -t matheuspro:latest \
  --build-arg VITE_GEMINI_API_KEY="sua_chave" .

docker run -p 3000:3000 matheuspro:latest
```

---

### E. AWS S3 + CloudFront

#### Passo 1: Criar S3 Bucket
```bash
aws s3 mb s3://matheuspro-app
```

#### Passo 2: Configurar para Website
```bash
aws s3 website s3://matheuspro-app \
  --index-document index.html \
  --error-document index.html
```

#### Passo 3: Upload Build
```bash
npm run build
aws s3 sync dist/ s3://matheuspro-app --delete
```

#### Passo 4: Configurar CloudFront
1. Crie distribuição no CloudFront
2. Configure cache para /
3. Aponte custom domain

---

## 🔒 Segurança em Produção

### ✅ HTTPS Obrigatório
- Vercel, Netlify, GitHub Pages: HTTPS automático
- Self-hosted: Use Let's Encrypt via Certbot

### ✅ Proteção de API Key
- **Nunca** exponha em código público
- Use variáveis de ambiente da plataforma
- Considere usar API gateway para proxear requisições

### ✅ CORS Configuration
Se usar proxy: configure CORS no servidor backend

### ✅ Rate Limiting
Google AI tem limites por conta:
- Free tier: 60 RPM
- Implementar queue no backend se necessário

---

## 📊 Monitoramento

### Vercel
- Acesso automático a logs e analytics
- Performance metrics em tempo real
- Error tracking integrado

### Netlify
- Analytics automático
- Logs de build disponíveis
- Notificações de deploy

### Self-Hosted
Considere adicionar:
- Sentry para error tracking
- Datadog ou New Relic para APM
- CloudFlare para DDoS protection

---

## 🔄 CI/CD Pipeline

### GitHub Actions (Recomendado)
```yaml
name: Build & Deploy

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run lint
      - run: npm run build
      - run: npm run preview &
      - uses: actions/upload-artifact@v3
        with:
          name: dist
          path: dist/

  deploy:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/download-artifact@v3
        with:
          name: dist
      - uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: .
```

---

## 🎯 Checklist de Deploy

### Pré-Deploy
- [ ] `npm run build` passa sem erros
- [ ] `npm run preview` funciona localmente
- [ ] `.env.local` **NÃO** foi commitado
- [ ] README.md está atualizado
- [ ] CHANGELOG criado

### Deploy
- [ ] Variáveis de ambiente configuradas
- [ ] Domain/URL verificado
- [ ] SSL/HTTPS ativado
- [ ] Build final testado em staging

### Pós-Deploy
- [ ] Testar em produção (não apenas preview)
- [ ] Verificar API calls funcionam
- [ ] Testar em múltiplos navegadores
- [ ] Monitorar logs por 24h

---

## 🚨 Troubleshooting

### "404 Not Found"
- Verifique se build foi feito: `npm run build`
- Confira pasta de publicação (deve ser `dist/`)
- Para GitHub Pages: acerte `base` em vite.config.js

### "API Key não funciona em produção"
- Verifique variável está configurada no dashboard
- Confirme nome exato: `VITE_GEMINI_API_KEY`
- Redeploy após adicionar variável

### "Build falha com erro"
```bash
# Limpar cache e reinstalar
rm -rf node_modules dist
npm ci
npm run build
```

### "Muito lento em produção"
- Vira modo de desenvolvimento por acidente?
- Habilite compression (gzip) no servidor
- Adicione CDN (CloudFlare, Cloudinary)

---

## 📈 Escalabilidade

Quando crescer:

1. **Backend próprio**
   - Proxy para Google AI API
   - Rate limiting customizado
   - Cache de respostas

2. **Banco de dados**
   - Persistir conversas
   - Analytics de uso
   - Múltiplos usuários

3. **Autenticação**
   - Auth0, Firebase, ou custom
   - Controle de acesso por modo
   - Billing integration

4. **Observabilidade**
   - Logging centralizado
   - APM (Application Performance Monitoring)
   - Real User Monitoring (RUM)

---

## 🆘 Support

### Recursos
- [Vercel Docs](https://vercel.com/docs)
- [Netlify Docs](https://docs.netlify.com/)
- [Vite Guide](https://vitejs.dev/guide/deployment.html)
- [Google AI API](https://ai.google.dev/)

### Contato
- Documentação local: [GUIA_USO.md](./GUIA_USO.md)
- Arquitetura: [ARQUITETURA.md](./ARQUITETURA.md)

---

**Status:** Pronto para deploy em produção ✅
