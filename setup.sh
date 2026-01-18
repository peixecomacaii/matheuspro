#!/bin/bash
# MATHEUS PRO - Quick Setup Script

echo "🍽️  Matheus PRO - Consultoria Gastronômica"
echo "════════════════════════════════════════════"
echo ""

# Step 1: Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não encontrado. Instale em nodejs.org"
    exit 1
fi
echo "✅ Node.js $(node --version) encontrado"

# Step 2: Install dependencies
echo ""
echo "📦 Instalando dependências..."
npm install --legacy-peer-deps
echo "✅ Dependências instaladas"

# Step 3: Create .env.local
echo ""
echo "🔑 Configurando variáveis de ambiente..."
if [ ! -f .env.local ]; then
    cp .env.example .env.local
    echo "✅ Arquivo .env.local criado"
    echo ""
    echo "⚠️  IMPORTANTE: Edite .env.local e adicione sua API KEY:"
    echo "   VITE_GEMINI_API_KEY=sua_chave_aqui"
    echo ""
    echo "   Obtenha a chave em: https://makersuite.google.com/app/apikey"
else
    echo "✅ .env.local já existe"
fi

# Step 4: Validate build
echo ""
echo "🔨 Validando build..."
npm run build > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo "✅ Build validado com sucesso"
else
    echo "❌ Build falhou. Verifique o console"
    exit 1
fi

# Step 5: Ready to run
echo ""
echo "════════════════════════════════════════════"
echo "✨ Tudo pronto! Execute:"
echo ""
echo "   npm run dev"
echo ""
echo "   Abra: http://localhost:5174"
echo ""
echo "📚 Documentação:"
echo "   • README.md - Overview"
echo "   • GUIA_USO.md - Como usar"
echo "   • ARQUITETURA.md - Detalhes técnicos"
echo "════════════════════════════════════════════"
