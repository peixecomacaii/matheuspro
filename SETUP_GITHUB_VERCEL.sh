#!/bin/bash
# COMANDOS EXATOS PARA peixecomacaii - COPIE E COLE DIRETO

echo "🚀 MATHEUS PRO - DEPLOY PARA GITHUB + VERCEL"
echo "═══════════════════════════════════════════════"
echo ""
echo "GitHub Username: peixecomacaii"
echo ""

# COPIE TODOS ESTES COMANDOS JUNTOS:

echo "COPIE E COLE TODOS ESTES COMANDOS NO POWERSHELL:"
echo ""
echo "═══════════════════════════════════════════════"
echo ""

cat << 'EOF'
# 1. Ir para a pasta do projeto
cd c:\Users\Matheus\Documents\matheuspro

# 2. Inicializar Git (se não tiver feito)
git init

# 3. Configurar Git (primeira vez apenas)
git config user.name "peixecomacaii"
git config user.email "seu.email@gmail.com"

# 4. Adicionar todos os arquivos
git add .

# 5. Fazer commit
git commit -m "Initial commit: Matheus PRO - Consultoria Gastronômica"

# 6. Renomear branch para main
git branch -M main

# 7. CONECTAR AO GITHUB (copie exatamente assim)
git remote add origin https://github.com/peixecomacaii/matheuspro.git

# 8. Fazer push para GitHub
git push -u origin main

EOF

echo ""
echo "═══════════════════════════════════════════════"
echo ""
echo "⚠️  ANTES DE EXECUTAR OS COMANDOS:"
echo ""
echo "1. Você precisa ter Git instalado:"
echo "   https://git-scm.com/download/win"
echo ""
echo "2. Você precisa criar o repositório no GitHub:"
echo "   https://github.com/new"
echo "   - Name: matheuspro"
echo "   - Public ou Private"
echo "   - Clique: Create repository"
echo ""
echo "3. DEPOIS execute os comandos acima no PowerShell"
echo ""

echo "═══════════════════════════════════════════════"
echo "COMANDOS PARA FAZER O DEPLOY NO VERCEL:"
echo "═══════════════════════════════════════════════"
echo ""
echo "# Após fazer push para GitHub:"
echo "vercel deploy"
echo ""
echo "# Configure a variável de ambiente:"
echo "vercel env add VITE_GEMINI_API_KEY"
echo "# Digite: AIzaSyAsqGz-9oY12VwM26sdpux67kJDz0E99yA"
echo ""
echo "# Deploy em produção:"
echo "vercel deploy --prod"
echo ""

echo "═══════════════════════════════════════════════"
echo "✅ PRONTO! Seu site estará em:"
echo "   https://matheuspro.vercel.app"
echo "═══════════════════════════════════════════════"
