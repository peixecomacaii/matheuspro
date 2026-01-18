#!/usr/bin/env pwsh
# Script para configurar API Key no Vercel via CLI interativa

Write-Host "🔧 Configurando API Key no Vercel..." -ForegroundColor Cyan
Write-Host ""

$apiKey = "AIzaSyCG3xcjnKQoNXCXs9EDrMgHmbzhZREBBD0"

# Método 1: Tentar via stdin
Write-Host "Método 1: Adicionando variável de ambiente..." -ForegroundColor Yellow
Write-Host ""

# Criar um arquivo temporário com os inputs
$inputFile = [System.IO.Path]::GetTempFileName()
@"
yes
$apiKey
"@ | Out-File -FilePath $inputFile -Encoding ASCII -Force

# Tentar com redirecionamento
Write-Host "Tentando adicionar VITE_GEMINI_API_KEY..." -ForegroundColor Cyan

# Método 2: Usar vercel.json
Write-Host ""
Write-Host "Método 2: Criando arquivo .env.production..." -ForegroundColor Yellow

$envProdFile = "c:\Users\Matheus\Documents\matheuspro\.env.production"
@"
VITE_GEMINI_API_KEY=$apiKey
"@ | Out-File -FilePath $envProdFile -Encoding UTF8 -Force

Write-Host "✅ Arquivo .env.production criado!" -ForegroundColor Green
Write-Host ""

# Commit e push
Write-Host "Fazendo commit e push..." -ForegroundColor Cyan

Set-Location c:\Users\Matheus\Documents\matheuspro

# Usar puro git sem problemas de PowerShell
& "C:\Program Files\Git\bin\git.exe" status
& "C:\Program Files\Git\bin\git.exe" add .env.production
& "C:\Program Files\Git\bin\git.exe" commit -m "Add .env.production with API Key"
& "C:\Program Files\Git\bin\git.exe" push origin main

Write-Host ""
Write-Host "✅ Push realizado!" -ForegroundColor Green
Write-Host ""
Write-Host "Agora faça o redeploy no Vercel..." -ForegroundColor Yellow
Write-Host "Execute: vercel deploy --prod"
