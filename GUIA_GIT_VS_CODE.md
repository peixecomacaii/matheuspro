╔════════════════════════════════════════════════════════════════════════════╗
║                                                                            ║
║              🚀 MODO ALTERNATIVO: GIT VIA VS CODE TERMINAL                ║
║                                                                            ║
║                        (Mais fácil e rápido!)                             ║
║                                                                            ║
╚════════════════════════════════════════════════════════════════════════════╝


PASSO 1: FECHAR TODOS OS POWERSHELL
═══════════════════════════════════════════════════════════════════════════

Feche o PowerShell que estava aberto (pode ter quedado cache)


PASSO 2: USAR GIT VIA VS CODE
═══════════════════════════════════════════════════════════════════════════

1. Abra o VS Code
2. Clique em: Terminal → New Terminal (ou Ctrl + `)
3. Execute os comandos abaixo


PASSO 3: COPIE E COLE ESTES COMANDOS NO TERMINAL DO VS CODE
═══════════════════════════════════════════════════════════════════════════

git init

git config user.name "peixecomacaii"

git config user.email "seu.email@gmail.com"

git add .

git commit -m "Initial commit: Matheus PRO - Consultoria Gastronômica"

git branch -M main

git remote add origin https://github.com/peixecomacaii/matheuspro.git

git push -u origin main


⚠️  IMPORTANTE: Quando pedir senha/token do GitHub:

1. Se pedir "Username for 'https://github.com':" → Digite: peixecomacaii
2. Se pedir "Password for 'https://github.com':" → 
   
   ❌ NÃO digite sua senha do GitHub!
   ✅ Gere um token em: https://github.com/settings/tokens
   
   Como gerar o token:
   - Acesse: https://github.com/settings/tokens
   - Clique: "Generate new token (classic)"
   - Nome: "Matheus PRO Deploy"
   - Selecione: "repo" (acesso completo)
   - Clique: "Generate token"
   - Copie o token
   - Cole no PowerShell (Clique direito → Paste)


═══════════════════════════════════════════════════════════════════════════

⏸️  SE ALGO ERRAR:

Se der erro ao fazer git push, provavelmente é que o repositório ainda não
foi criado no GitHub. Faça isto ANTES:

1. Acesse: https://github.com/new
2. Repository name: matheuspro
3. Description: Matheus PRO - Consultoria Gastronômica
4. Clique: Create repository
5. DEPOIS execute os comandos git acima


═══════════════════════════════════════════════════════════════════════════

✅ PRÓXIMO PASSO (DEPOIS QUE TERMINAR):

Após fazer git push com sucesso, execute:

vercel deploy

E siga os passos para fazer deploy no Vercel!


═══════════════════════════════════════════════════════════════════════════
