# 📐 Arquitetura Técnica - Matheus PRO

## Visão Geral da Arquitetura

```
┌─────────────────────────────────────────────────────────┐
│                    MATHEUS PRO APP                       │
│                   (React 19 + Vite)                      │
└─────────────────────────────────────────────────────────┘
                          │
        ┌─────────────────┼─────────────────┐
        │                 │                 │
    ┌───▼───┐        ┌────▼────┐      ┌───▼───┐
    │ State │        │  Hooks   │      │ UI    │
    │Manager│        │ (Custom) │      │Comp.  │
    └───────┘        └──────────┘      └───────┘
        │                 │                 │
    ┌───▼──────────────────▼─────────────────┼───┐
    │         useGemini Hook                  │   │
    │  ┌────────────────────────────────┐    │   │
    │  │ • State (messages, isTyping)   │    │   │
    │  │ • API Integration              │    │   │
    │  │ • Error Handling               │    │   │
    │  │ • Auto-Retry (Exponential BO)  │    │   │
    │  └────────────────────────────────┘    │   │
    └─────────────────────────────────────────┘───┘
                          │
        ┌─────────────────┴──────────────────┐
        │                                    │
    ┌───▼──────────────┐      ┌────────────▼──┐
    │  Google Generative AI   │   MODES Config│
    │  (Gemini Pro)           │                │
    │                         │ • SALES        │
    │ • Chat API              │ • TECHNICAL    │
    │ • System Instruction    │ • MARKETING    │
    │ • Exponential Backoff    │                │
    └────────────────────────┴────────────────┘
```

## Fluxo de Dados

### 1. **Entrada do Usuário**
```
User Input → InputBar Component
     ↓
handleSend() → setInput('')
     ↓
sendMessage(userMessage)
```

### 2. **Processamento na API**
```
sendMessage()
     ↓
Valida API Key (import.meta.env.VITE_GEMINI_API_KEY)
     ↓
Adiciona mensagem ao histórico (setMessages)
     ↓
callWithExponentialBackoff() → chat.sendMessage()
     ↓
Resgata response.response.text()
     ↓
Atualiza histórico com resposta IA
     ↓
setIsTyping(false) → UI Atualiza
```

### 3. **Renderização**
```
ChatContainer
     ↓
map(messages) → ChatMessage components
     ↓
ReactMarkdown renderiza conteúdo
     ↓
Auto-scroll para último elemento
```

## Componentes Detalhados

### App.jsx (Principal)
```jsx
function App()
├── useState: selectedMode
├── useGemini(selectedMode) → { messages, isTyping, error, sendMessage, clearMessages }
├── handleModeChange(newMode)
│   ├── setSelectedMode(newMode)
│   └── clearMessages()
├── useMemo: memoModes
└── return
    ├── Header (fixo)
    │   ├── Logo + Branding
    │   ├── ModeSelector
    │   ├── Novo Conversa Button
    │   └── Error Display
    ├── ChatContainer (expansível)
    │   ├── Empty State
    │   ├── map(messages)
    │   │   └── ChatMessage
    │   └── Loading Indicator
    └── InputBar (fixo)
        ├── Input Field
        └── Send Button
```

### useGemini Hook
```javascript
useGemini(mode)
├── State
│   ├── messages: Message[]
│   ├── isTyping: boolean
│   └── error: string | null
├── sendMessage(userMessage)
│   ├── Validação
│   ├── API Call (callWithExponentialBackoff)
│   └── State Updates
├── clearMessages()
│   ├── setMessages([])
│   └── setError(null)
└── return { messages, isTyping, error, sendMessage, clearMessages }
```

### callWithExponentialBackoff Function
```javascript
callWithExponentialBackoff(fn, maxRetries=5, initialDelayMs=1000)
├── for (attempt = 0 to maxRetries)
│   ├── try
│   │   └── return await fn()
│   └── catch error
│       ├── if error.status === 429 && attempt < maxRetries-1
│       │   ├── delay = initialDelayMs * 2^attempt
│       │   └── await setTimeout(delay)
│       └── else throw error
```

### Componente ModeSelector
```jsx
ModeSelector({ selectedMode, onModeChange, modes })
├── State: isOpen (boolean)
├── Button Principal
│   └── Menu Icon + Nome Modo Atual
└── Dropdown Menu
    └── map(modes)
        └── Botões de Seleção
```

### Componente ChatMessage
```jsx
ChatMessage({ message })
├── isUser = message.role === 'user'
├── Container (flex)
└── Content Box
    └── ReactMarkdown
        ├── Código
        ├── Listas
        ├── Bold/Italic
        └── Links
```

### Componente ChatContainer
```jsx
ChatContainer({ messages, isTyping })
├── useRef: endOfMessagesRef
├── useEffect: Auto-scroll
├── Empty State ou
├── Messages List
│   ├── map(messages)
│   │   └── ChatMessage
│   └── Loading Indicator (se isTyping)
└── Scroll Target (div ref)
```

### Componente InputBar
```jsx
InputBar({ onSend, isDisabled })
├── State: input (string)
├── handleSend()
│   ├── Valida input
│   ├── onSend(input)
│   └── Limpa input
├── handleKeyDown()
│   └── Enter (sem Shift) = handleSend()
└── JSX
    ├── Input
    └── Send Button
```

## Sistema de Modos (MODES)

### Estrutura
```javascript
const MODES = {
  [MODE_KEY]: {
    id: string,
    name: string (com emoji),
    icon: string,
    systemInstruction: string (prompt detalhado)
  }
}
```

### MODO VENDAS
- **Foco**: Engenharia de Cardápio, Precificação, Estratégia
- **Matriz**: BCG (Stars, Cash Cows, Question Marks, Dogs)
- **Métrica**: Ticket médio, Rentabilidade, Mix de produtos
- **Referência**: Economia aplicada à gastronomia

### MODO TÉCNICO
- **Foco**: Ciência dos Alimentos, Técnicas culinária
- **Referência**: Harold McGee - "On Food and Cooking"
- **Conceitos**: Reações químicas, Temperatura, Fermentação
- **Aplicação**: Precisão técnica, Otimização de processos

### MODO MARKETING
- **Foco**: Branding, Experiência, Storytelling
- **Estratégias**: Social media, Fidelização, Diferenciação
- **Psicologia**: Comportamento consumidor, Emoção
- **Objetivo**: Transformar clientes em brand advocates

## Gerenciamento de Erros

### Níveis de Tratamento
1. **Validação de API Key**
   ```javascript
   if (!apiKey) {
     setError('API key não configurada...')
   }
   ```

2. **Retry com Exponential Backoff**
   ```javascript
   if (error.status === 429) {
     // Retry automático com delay exponencial
   }
   ```

3. **Captura Geral**
   ```javascript
   catch (err) {
     setError(err.message || 'Erro ao comunicar com a API')
   }
   ```

4. **UI Error Display**
   - Red border + Background
   - Mensagem clara ao usuário
   - Persistência até nova tentativa

## Performance

### Otimizações Implementadas

1. **useMemo**: MODES constante (evita recriação)
2. **useCallback**: sendMessage, clearMessages (dependências controladas)
3. **useRef**: endOfMessagesRef (não cause re-renders)
4. **Lazy Import**: GoogleGenerativeAI importado dinamicamente
5. **Auto-scroll**: useEffect com dependências específicas

### Escalabilidade

- **Histórico**: Armazenado em estado React (limpe com "Nova Conversa")
- **Rate Limiting**: Exponential backoff automático
- **Mensagens**: Renderizadas em lista (O(n) performance adequada)

## Estilos (Tailwind CSS)

### Tema
- **Dark Mode**: `bg-slate-950`, `#050505`
- **Borders**: `border-white/10` (10% opacidade)
- **Backdrop**: `backdrop-blur-md` (efeito glassmorphism)

### Componentes
- **Botões**: Gradiente + Hover Scale (1.05) + Shadow
- **Cards**: Border subtle + Backdrop blur
- **Input**: Border focus color change + Background hover
- **Text**: Cores escaladas de white (100% → 40%)

## Fluxo de Mudança de Modo

```
User clica em novo modo
     ↓
handleModeChange(newMode)
     ↓
setSelectedMode(newMode)
clearMessages() ← Limpa histórico anterior
     ↓
useGemini re-executa com novo mode
     ↓
UI renderiza vazia com nova systemInstruction pronta
```

## Deploy & Environment

### Variáveis de Ambiente
```
VITE_GEMINI_API_KEY = [sua chave de API]
```

### Segurança
- **Nunca** commite `.env.local`
- API Key deve estar em `.gitignore`
- Deploye em plataforma com suporte a secrets (Vercel, etc)

### Build
```bash
npm run build  # Cria /dist otimizado
```

---

**Última Atualização**: Janeiro 2026
**Status**: Production Ready ✅
