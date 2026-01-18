#!/usr/bin/env pwsh
# Script para inicializar Git e fazer push no GitHub
# Execute este arquivo no PowerShell

$token = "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"
$username = "peixecomacaii"
$email = "seu.email@gmail.com"
$repoUrl = "https://$($token)@github.com/$username/matheuspro.git"

# Tentar encontrar git
$gitPaths = @(
    "C:\Program Files\Git\bin\git.exe",
    "C:\Program Files (x86)\Git\bin\git.exe",
    "C:\Users\$env:USERNAME\AppData\Local\Programs\Git\bin\git.exe",
    "git"
)

$gitCmd = $null
foreach ($path in $gitPaths) {
    if (Test-Path $path) {
        $gitCmd = $path
        Write-Host "✅ Git encontrado em: $path" -ForegroundColor Green
        break
    }
}

if ($null -eq $gitCmd) {
    Write-Host "❌ Git não encontrado em nenhum local conhecido!" -ForegroundColor Red
    Write-Host "Tente instalar Git de: https://git-scm.com/download/win" -ForegroundColor Yellow
    exit 1
}

# Mudar para o diretório do projeto
$projectPath = "c:\Users\Matheus\Documents\matheuspro"
cd $projectPath
Write-Host "📁 Diretório: $projectPath" -ForegroundColor Cyan

# Executar comandos git
Write-Host "`n▶ Inicializando Git..." -ForegroundColor Cyan
& $gitCmd init

Write-Host "`n▶ Configurando usuário..." -ForegroundColor Cyan
& $gitCmd config user.name $username
& $gitCmd config user.email $email

Write-Host "`n▶ Adicionando arquivos..." -ForegroundColor Cyan
& $gitCmd add .

Write-Host "`n▶ Fazendo commit..." -ForegroundColor Cyan
& $gitCmd commit -m "Initial commit: Matheus PRO - Consultoria Gastronômica"

Write-Host "`n▶ Renomeando branch..." -ForegroundColor Cyan
& $gitCmd branch -M main

Write-Host "`n▶ Adicionando remote..." -ForegroundColor Cyan
& $gitCmd remote add origin $repoUrl

Write-Host "`n▶ Fazendo push para GitHub..." -ForegroundColor Cyan
& $gitCmd push -u origin main

Write-Host "`n✅ Git push concluído com sucesso!" -ForegroundColor Green
Write-Host "`nPróximo passo: vercel deploy" -ForegroundColor Yellow
