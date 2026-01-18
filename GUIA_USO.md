# 🍽️ Matheus PRO - Consultoria Gastronômica

Sistema de consultoria especializada em gastronomia com três modos de expertise distintos, alimentado por Google Generative AI.

## 🎯 Recursos Principais

### 🏆 Três Modos de Consultoria
1. **MODO VENDAS** - Engenharia de Cardápio (Matriz BCG, precificação estratégica)
2. **MODO TÉCNICO** - Ciência dos Alimentos (Harold McGee, técnicas culinária)
3. **MODO MARKETING** - Branding e Experiência do Cliente (storytelling, estratégias sociais)

### 💎 Arquitetura Premium
- **Framework**: React 19 + Vite
- **Estilização**: Tailwind CSS com Dark Mode Profundo (#050505)
- **IA**: Google Generative AI (Gemini Pro)
- **Ícones**: Lucide-React
- **Markdown**: React-Markdown para renderização de conteúdo rico

## 🚀 Instalação

### 1. Clonar/Acessar o repositório
```bash
cd matheuspro
```

### 2. Instalar dependências
```bash
npm install
```

### 3. Configurar API Key
Copie `.env.example` para `.env.local` e adicione sua chave:

```bash
# .env.local
VITE_GEMINI_API_KEY=sua_api_key_aqui
```

**Obtenha sua chave em**: [Google AI Studio](https://makersuite.google.com/app/apikey)

### 4. Executar em desenvolvimento
```bash
npm run dev
```

A aplicação estará disponível em: **http://localhost:5173**

## 📋 Estrutura de Código

### Componentes Principais

#### `useGemini(mode)`
Hook personalizado que gerencia:
- Histórico de mensagens
- Estado de digitação (`isTyping`)
- Erros e falhas de API
- Exponential Backoff automático (retry para erro 429)

```javascript
const { messages, isTyping, error, sendMessage, clearMessages } = useGemini('SALES')
```

#### `callWithExponentialBackoff(fn)`
Sistema de retry resiliente:
- Máximo de 5 tentativas
- Delay inicial: 1000ms (duplica a cada tentativa)
- Ideal para rate limiting

#### Componentes de UI
- **ChatMessage**: Renderiza mensagens com Markdown
- **ChatContainer**: Área expansível com auto-scroll
- **InputBar**: Barra de entrada com validação
- **ModeSelector**: Switcher de modos com dropdown

### Constante MODES
Define especialidades de cada modo com `systemInstruction` detalhadas:

```javascript
const MODES = {
  SALES: {
    name: '🏆 Vendas',
    systemInstruction: '...'
  },
  TECHNICAL: {
    name: '🧪 Técnico',
    systemInstruction: '...'
  },
  MARKETING: {
    name: '🎨 Marketing',
    systemInstruction: '...'
  }
}
```

## 🎨 Design System

### Cores
- **Background**: `#050505` (Dark Mode Profundo)
- **Cards**: `border-white/10` com `backdrop-blur-md`
- **Botões**: Gradiente `from-purple-600 to-blue-600`
- **Hover**: Escala suave (1.05) com shadow

### Layout
- **Header**: Fixo, altura 64px
- **Chat**: Flexível (`flex-grow`), overflow-y auto
- **Input**: Fixo na base, max-width 800px

## 📝 Uso

1. **Selecionar Modo**: Use o dropdown no header para trocar entre os 3 modos
2. **Digite uma Pergunta**: O input suporta Enter para enviar
3. **Visualizar Resposta**: Markdown é renderizado automaticamente
4. **Nova Conversa**: Clique em "Nova Conversa" para limpar histórico

### Exemplos de Perguntas

**Modo Vendas:**
- "Como aplicar a Matriz BCG no meu cardápio?"
- "Qual é o preço ideal para um prato premium?"

**Modo Técnico:**
- "Qual é a temperatura exata para sous-vide de frango?"
- "Como ocorre a reação de Maillard?"

**Modo Marketing:**
- "Como criar uma experiência memorável?"
- "Estratégias de fidelização para restaurantes?"

## 🔧 Desenvolvimento

### Adicionar Novo Modo
1. Adicione à constante `MODES` em `App.jsx`
2. Defina `systemInstruction` com expertise específica
3. O resto funciona automaticamente

### Customizar Estilos
Todos os estilos usam Tailwind CSS. Para modificar:
- Altere as classes no JSX
- Estilos globais em `App.css`

### Gerenciar Estado
O hook `useGemini` já cuida de:
- Histórico de mensagens
- Loading state
- Error handling
- Retry automático

## 📦 Build para Produção

```bash
npm run build
```

Gera os arquivos otimizados em `dist/`

## 🐛 Troubleshooting

### "API key não configurada"
- Certifique-se de que `.env.local` existe
- Variável deve ser `VITE_GEMINI_API_KEY`
- Reinicie o servidor de desenvolvimento

### Erro 429 (Rate Limit)
- O sistema faz retry automático com backoff exponencial
- Aguarde alguns segundos entre requisições massivas

### Markdown não renderiza
- Verifique se `react-markdown` está instalado
- Confirme que o texto da API contém conteúdo Markdown válido

## 🚀 Deployment

### Vercel (Recomendado)
```bash
vercel deploy
```

Certifique-se de adicionar `VITE_GEMINI_API_KEY` no dashboard do Vercel

### Outras Plataformas
1. Build: `npm run build`
2. Deploy a pasta `dist/`
3. Configure variáveis de ambiente

## 📚 Referências

- [Google Generative AI Docs](https://ai.google.dev/)
- [React Hooks](https://react.dev/reference/react)
- [Tailwind CSS](https://tailwindcss.com/)
- [Lucide Icons](https://lucide.dev/)
- [React Markdown](https://github.com/remarkjs/react-markdown)

## 📄 Licença

Privado - Matheus PRO

---

**Desenvolvido com maestria em React & UX Design** 🎯✨
