# 🍽️ Matheus PRO - Consultoria Gastronômica

> **Consultoria especializada em gastronomia com três modos de expertise distintos, powered by Google Generative AI**

---

## 🎯 O que é Matheus PRO?

Um sistema inteligente de consultoria gastronômica que combina três áreas de especialização em um único assistente:

| Modo | Especialidade | Foco |
|------|---------------|------|
| 🏆 **Vendas** | Engenharia de Cardápio | Rentabilidade, Matriz BCG, Precificação |
| 🧪 **Técnico** | Ciência dos Alimentos | Técnicas culinária, Reações químicas, Qualidade |
| 🎨 **Marketing** | Branding & Experiência | Storytelling, Fidelização, Diferenciação |

---

## 🚀 Quick Start

### Pré-requisitos
- Node.js 18+ 
- npm ou yarn
- Chave de API do Google Generative AI

### 1️⃣ Setup
```bash
# Clonar/acessar repositório
cd matheuspro

# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env.local
# Editar .env.local e adicionar sua VITE_GEMINI_API_KEY
```

### 2️⃣ Executar
```bash
npm run dev
```

Abra [http://localhost:5174](http://localhost:5174) no navegador.

### 3️⃣ Build
```bash
npm run build  # Gera /dist para produção
```

---

## 📋 Tecnologias

### Frontend
- **React 19** - Framework UI moderno
- **Vite** - Build tool ultra-rápido
- **Tailwind CSS** - Estilização utilitária
- **Lucide React** - Ícones minimalistas

### IA & API
- **@google/generative-ai** - Gemini Pro API
- **React Markdown** - Renderização de conteúdo Markdown

### Gerenciamento
- **React Hooks** - useState, useEffect, useRef, useCallback, useMemo
- **Custom Hook (useGemini)** - Gerenciamento de API e estado

---

## 🏗️ Arquitetura

### Estrutura de Arquivos
```
matheuspro/
├── src/
│   ├── App.jsx              # Componente principal
│   ├── App.css              # Estilos customizados
│   ├── main.jsx             # Entrada React
│   ├── index.css            # Estilos globais
│   └── assets/
├── .env.local               # Variáveis de ambiente (gitignored)
├── .env.example             # Template de variáveis
├── package.json             # Dependências
├── vite.config.js           # Configuração Vite
├── tailwind.config.js       # Configuração Tailwind
├── postcss.config.js        # Configuração PostCSS
├── GUIA_USO.md             # Guia completo de uso
├── ARQUITETURA.md          # Detalhes técnicos profundos
└── README.md               # Este arquivo
```

### Componentes Principais

#### `useGemini(mode)` Hook
Gerencia toda a lógica de IA:
```javascript
const { messages, isTyping, error, sendMessage, clearMessages } = useGemini('SALES')
```

**Funcionalidades:**
- ✅ Histórico de mensagens
- ✅ Estado de digitação (loading)
- ✅ Tratamento de erros
- ✅ Retry automático com Exponential Backoff
- ✅ System Instruction dinâmico por modo

#### `callWithExponentialBackoff(fn)`
Sistema resiliente de retry:
- Máximo 5 tentativas
- Delay exponencial: 1s → 2s → 4s → 8s → 16s
- Ideal para rate limiting (erro 429)

#### Componentes UI
| Componente | Responsabilidade |
|-----------|------------------|
| `App` | Orquestração principal |
| `Header` | Branding + Seletor de modos |
| `ChatContainer` | Área de mensagens com auto-scroll |
| `ChatMessage` | Renderização de msgs com Markdown |
| `InputBar` | Input + Botão de envio |
| `ModeSelector` | Dropdown de modos |

---

## 🎨 Design & UX

### Tema Visual
- **Cor Principal**: Dark Mode Profundo (`#050505`)
- **Acentos**: Gradiente Purple → Blue
- **Efeito**: Glassmorphism com `backdrop-blur-md`
- **Borders**: Subtle white/10 (10% opacidade)

### Layout
```
┌─────────────────────────────────────┐
│  Header (FIXO) - Branding + Modos   │ 64px
├─────────────────────────────────────┤
│                                     │
│  Chat Area (EXPANSÍVEL)             │ flex-grow
│  - Auto-scroll                      │
│  - Markdown support                 │
│  - Typing indicator                 │
│                                     │
├─────────────────────────────────────┤
│  Input Bar (FIXO) - max-width: 800px│ 88px
└─────────────────────────────────────┘
```

### Animações
- **Buttons**: Scale 1.05 on hover + shadow
- **Auto-scroll**: Smooth behavior
- **Loading**: Spinner animate-spin
- **Transitions**: 200ms duration

---

## 💡 Como Usar

### 1. Escolher Modo
Clique no dropdown no header e selecione:
- **🏆 Vendas** → Para estratégia de preços e cardápio
- **🧪 Técnico** → Para técnicas e ciência culinária
- **🎨 Marketing** → Para branding e experience

### 2. Fazer Perguntas
Digite sua pergunta no input e pressione:
- **Enter** ou clique no botão Send
- O sistema vai pensar (veja o "Digitando...")

### 3. Ver Respostas
As respostas suportam:
- ✅ **Markdown** (bold, italic, code)
- ✅ **Listas** (ul, ol)
- ✅ **Blocos de código** (com syntax highlighting)
- ✅ **Links** e formatação

### 4. Nova Conversa
Clique em "Nova Conversa" para limpar o histórico e começar do zero.

---

## 🔧 Configuração

### Variáveis de Ambiente
```bash
# .env.local
VITE_GEMINI_API_KEY=sua_api_key_do_google_ai
```

**Como obter sua chave:**
1. Vá para [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Clique em "Create API Key"
3. Copie e cole em `.env.local`

### Customizações

#### Adicionar Novo Modo
Edit `src/App.jsx`, na constante `MODES`:
```javascript
const MODES = {
  SALES: { /* ... */ },
  TECHNICAL: { /* ... */ },
  MARKETING: { /* ... */ },
  // Adicione aqui:
  NOVO_MODO: {
    id: 'novo_modo',
    name: '🆕 Novo Modo',
    systemInstruction: 'Você é especialista em...'
  }
}
```

#### Mudar Cores
Edite as classes Tailwind em `App.jsx`:
```jsx
// Exemplo: mudar cor do botão
className="bg-gradient-to-r from-purple-600 to-blue-600"
// Para:
className="bg-gradient-to-r from-green-600 to-cyan-600"
```

#### Ajustar Retry
Em `callWithExponentialBackoff()`, mude:
```javascript
maxRetries = 5        // Número de tentativas
initialDelayMs = 1000 // Delay inicial em ms
```

---

## 🐛 Troubleshooting

### ❌ "API key não configurada"
**Solução:**
- Certifique-se de que `.env.local` existe
- Variável deve ser exatamente: `VITE_GEMINI_API_KEY`
- Reinicie o servidor (`npm run dev`)

### ❌ Erro 429 (Too Many Requests)
**Solução:**
- Sistema faz retry automático
- Aguarde alguns segundos entre requisições
- Se persistir, aguarde 1-2 minutos

### ❌ Markdown não renderiza corretamente
**Solução:**
- Verifique se `react-markdown` está instalado: `npm list react-markdown`
- Redireite a página
- Verifique o console do navegador (F12)

### ❌ Servidor não inicia
**Solução:**
```bash
# Limpar node_modules e reinstalar
rm -r node_modules package-lock.json
npm install
npm run dev
```

---

## 📚 Documentação Completa

Para documentação detalhada:
- **[GUIA_USO.md](./GUIA_USO.md)** - Guia passo-a-passo de uso
- **[ARQUITETURA.md](./ARQUITETURA.md)** - Detalhes técnicos da arquitetura

---

## 🚀 Deploy

### Vercel (Recomendado)
```bash
npm install -g vercel
vercel deploy
```

Depois configure `VITE_GEMINI_API_KEY` no dashboard do Vercel.

### Outras Plataformas
1. Build: `npm run build`
2. Deploy pasta `dist/`
3. Configure variáveis de ambiente

---

## 📊 Performance

- ✅ Build otimizado: 317KB (gzipped 99KB)
- ✅ Lazy loading de GoogleGenerativeAI
- ✅ Exponential Backoff para rate limiting
- ✅ Auto-scroll eficiente com useRef
- ✅ Memoização de constantes com useMemo

---

## 📄 Licença

Privado - Matheus PRO © 2026

---

## 👨‍💻 Desenvolvido com Maestria

**Framework:** React 19 + Vite  
**Estilo:** Tailwind CSS  
**IA:** Google Generative AI  
**UX:** Dark Mode + Glassmorphism  

> Combinando precisão técnica com elegância visual para consultoria gastronômica de elite.

---

**Pronto para começar? Clique em [Quick Start](#-quick-start)** 🚀
