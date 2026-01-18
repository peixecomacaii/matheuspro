╔════════════════════════════════════════════════════════════════════════════╗
║                                                                            ║
║         🎯 GUIA VISUAL: ONDE CLICAR NO VERCEL PARA ADICIONAR API KEY      ║
║                                                                            ║
║                        (Passo a passo com detalhes)                       ║
║                                                                            ║
╚════════════════════════════════════════════════════════════════════════════╝


PASSO 1: ABRA VERCEL E CLIQUE EM MATHEUSPRO
═══════════════════════════════════════════════════════════════════════════

Acesse: https://vercel.com/dashboard

Você vai ver uma lista com seus projetos.

Procure por "matheuspro" e clique nele.


PASSO 2: CLIQUE NA ABA "SETTINGS"
═══════════════════════════════════════════════════════════════════════════

No topo da página, você vai ver estas abas:
┌──────────────────────────────────────┐
│ Overview | Deployments | Settings    │ ← CLIQUE AQUI
└──────────────────────────────────────┘

Clique em: "Settings"


PASSO 3: PROCURE "ENVIRONMENT VARIABLES" NO MENU ESQUERDO
═══════════════════════════════════════════════════════════════════════════

No lado esquerdo, você vai ver um menu:

Settings
├── General
├── Domains
├── Integrations
├── Environment Variables  ← CLIQUE AQUI
├── Git
└── ...


PASSO 4: ONDE VOCÊ VAI ADICIONAR A CHAVE
═══════════════════════════════════════════════════════════════════════════

Depois que entrar em "Environment Variables", você vai ver:

┌─────────────────────────────────────────────────────────┐
│                   Environment Variables                 │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  [Add New Environment Variable]  ← CLIQUE AQUI         │
│                                                         │
│  List of existing variables (if any)                   │
│                                                         │
└─────────────────────────────────────────────────────────┘


PASSO 5: QUANDO CLICAR EM "ADD NEW", ABRIR-SE-Á ESTE FORMULÁRIO
═══════════════════════════════════════════════════════════════════════════

┌─────────────────────────────────────────────────────────┐
│  Name:  [________________]                              │
│         └─ Aqui você escreve: VITE_GEMINI_API_KEY      │
│                                                         │
│  Value: [***** ROXO *****]                             │
│         └─ Aqui você APAGA o roxo e cola a chave:      │
│            AIzaSyCG3xcjnKQoNXCXs9EDrMgHmbzhZREBBD0     │
│                                                         │
│  Environments:                                          │
│  ☐ Development   ☐ Preview   ☐ Production              │
│  └─ Marque TODOS os três checkboxes!                   │
│                                                         │
│  [Cancel]  [Save]                                      │
│            └─ Clique aqui depois de preencher          │
└─────────────────────────────────────────────────────────┘


PASSO 6: INSTRUÇÕES DETALHADAS
═══════════════════════════════════════════════════════════════════════════

1️⃣  Na caixa "Name":
    Escreva: VITE_GEMINI_API_KEY

2️⃣  Na caixa "Value" (que aparece em roxo/mascarado):
    ❌ NÃO apague nada primeiro!
    ✅ Clique dentro da caixa (pode estar vazia mesmo)
    ✅ Cole a chave:
       AIzaSyCG3xcjnKQoNXCXs9EDrMgHmbzhZREBBD0

3️⃣  Em "Environments", marque TODOS:
    ☑ Development
    ☑ Preview
    ☑ Production

4️⃣  Clique: [Save] (botão azul no canto inferior direito)


PASSO 7: DEPOIS DE SALVAR
═══════════════════════════════════════════════════════════════════════════

Você vai voltar para a lista de variáveis e verá:

┌─────────────────────────────────────────────────────────┐
│ Name:  VITE_GEMINI_API_KEY                              │
│ Value: ••••••••••••••••••••••••••••••••••••              │
│        (mascarado por segurança - é normal)             │
│ Envs:  Development, Preview, Production                 │
│                                                         │
│ [Edit]  [Delete]                                        │
└─────────────────────────────────────────────────────────┘


PASSO 8: AGORA REDEPLOY O PROJETO
═══════════════════════════════════════════════════════════════════════════

Volte para o projeto (clique em "Overview" no topo)

Vá em "Deployments" (segunda aba)

Procure o deployment mais recente (topo da lista)

Clique nos 3 pontinhos (⋮) ao lado dele

Clique em "Redeploy"

Aguarde até aparecer "✓ Ready" em verde


═══════════════════════════════════════════════════════════════════════════

📌 RESUMO RÁPIDO:

1. https://vercel.com/dashboard
2. Clique em "matheuspro"
3. Aba "Settings"
4. Menu esquerdo: "Environment Variables"
5. Botão: "Add New Environment Variable"
6. Name: VITE_GEMINI_API_KEY
7. Value: AIzaSyCG3xcjnKQoNXCXs9EDrMgHmbzhZREBBD0
8. Marque: Development ☑ Preview ☑ Production ☑
9. Clique: [Save]
10. Volte e faça Redeploy
11. Aguarde "✓ Ready"
12. Teste em: https://matheuspro-three.vercel.app


═══════════════════════════════════════════════════════════════════════════

❓ DÚVIDAS:

P: O que é aquele roxo que aparece?
R: É o Vercel mascarando a chave por segurança. Você clica dentro e cola
   a nova chave normalmente.

P: Preciso apagar o roxo antes?
R: Não! Clique dentro e ele some automaticamente quando você começa a
   digitar/colar.

P: Preciso marcar Development, Preview E Production?
R: Sim! Marque todos os três para garantir que funciona em todos os
   ambientes.

P: Depois de clicar Save, preciso fazer redeploy?
R: Sim! Volte em Deployments e clique "Redeploy" no deploy mais recente.

═══════════════════════════════════════════════════════════════════════════
