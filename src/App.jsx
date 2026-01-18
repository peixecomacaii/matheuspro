import { useState, useEffect, useRef, useCallback, useMemo, useReducer } from 'react'
import {
  Menu,
  Send,
  Loader,
  MessageCircle,
  ChefHat,
  Zap,
  X,
  CheckCircle,
  AlertCircle,
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import './App.css'

// ============================================================================
// CONSTANTES - MODOS DE CONSULTORIA
// ============================================================================

const MODES = {
  SALES: {
    id: 'sales',
    name: 'Vendas',
    description: 'Estratégia de preços e mix de produtos',
    icon: Zap,
    color: 'zinc',
    systemInstruction: `Você é um especialista em Engenharia de Cardápio com foco em estratégia de vendas. 
Sua expertise inclui:
- Matriz BCG (Boston Consulting Group) para análise de pratos
- Precificação estratégica e psicologia do consumidor
- Mix de produtos para maximizar margem e volume
- Análise competitiva e posicionamento de preço
- Técnicas de upsell e cross-sell

Sempre forneça recomendações práticas com números, tendências de mercado e exemplos de sucesso.
Foque em aumentar o ticket médio e a rentabilidade do negócio.`,
  },
  TECHNICAL: {
    id: 'technical',
    name: 'Técnico',
    description: 'Ciência dos alimentos e técnicas culinárias',
    icon: ChefHat,
    color: 'zinc',
    systemInstruction: `Você é um especialista em Ciência dos Alimentos com profundo conhecimento da obra de Harold McGee.
Sua expertise inclui:
- Reações químicas na culinária (Maillard, caramelização, etc.)
- Técnicas de cozimento e seu impacto nutricional
- Fermentação e preservação de alimentos
- Texturas, sabores e aromas em nível molecular
- Controle de temperatura e timing precisos
- Segurança alimentar e HACCP

Explique os "porquês" científicos por trás das técnicas. Use termos técnicos quando apropriado e sempre cite referências científicas.`,
  },
  MARKETING: {
    id: 'marketing',
    name: 'Marketing',
    description: 'Branding e experiência do cliente',
    icon: MessageCircle,
    color: 'zinc',
    systemInstruction: `Você é um especialista em Branding e Experiência do Cliente no segmento gastronômico.
Sua expertise inclui:
- Storytelling e narrativa de marca
- Experiência sensorial (ambientação, apresentação, embalagem)
- Estratégias de engajamento em redes sociais
- Psicologia do consumidor e comportamento de compra
- Fidelização e loyalty programs
- Posicionamento de marca e diferenciação

Crie estratégias que transformem clientes em brand advocates. Foco em emocional e conexão humana.`,
  },
}

// ============================================================================
// STATE REDUCER - Gerenciamento centralizado
// ============================================================================

const initialState = {
  selectedMode: 'SALES',
  messages: [],
  isTyping: false,
  error: null,
  isMenuOpen: false,
}

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_MODE':
      return { ...state, selectedMode: action.payload, messages: [], error: null }
    case 'ADD_MESSAGE':
      return { ...state, messages: [...state.messages, action.payload] }
    case 'SET_TYPING':
      return { ...state, isTyping: action.payload }
    case 'SET_ERROR':
      return { ...state, error: action.payload }
    case 'CLEAR_MESSAGES':
      return { ...state, messages: [], error: null }
    case 'TOGGLE_MENU':
      return { ...state, isMenuOpen: !state.isMenuOpen }
    case 'CLOSE_MENU':
      return { ...state, isMenuOpen: false }
    default:
      return state
  }
}

// ============================================================================
// HOOK PERSONALIZADO - useGemini
// ============================================================================

function useGemini(mode, dispatch) {
  const sendMessage = useCallback(
    async (userMessage) => {
      if (!userMessage.trim()) return

      const apiKey = import.meta.env.VITE_GEMINI_API_KEY
      if (!apiKey) {
        dispatch({ type: 'SET_ERROR', payload: 'Chave de API não configurada. Configure VITE_GEMINI_API_KEY no .env.local' })
        return
      }

      dispatch({ type: 'SET_ERROR', payload: null })
      dispatch({ type: 'ADD_MESSAGE', payload: { role: 'user', content: userMessage } })
      dispatch({ type: 'SET_TYPING', payload: true })

      try {
        const { GoogleGenerativeAI } = await import('@google/generative-ai')
        const genAI = new GoogleGenerativeAI(apiKey)
        const systemInstruction = MODES[mode].systemInstruction
        const model = genAI.getGenerativeModel({
          model: 'gemini-pro',
          systemInstruction: systemInstruction,
        })

        // Obter histórico de mensagens do estado atual
        const state = { messages: [] } // Será atualizado por dispatch
        
        const chat = model.startChat({
          history: [], // Novo chat para cada modo
        })

        const response = await callWithExponentialBackoff(() =>
          chat.sendMessage(userMessage)
        )

        const aiMessage = response.response.text()
        dispatch({ type: 'ADD_MESSAGE', payload: { role: 'assistant', content: aiMessage } })
      } catch (err) {
        const errorMsg =
          err.message || 'Erro ao comunicar com a API. Tente novamente.'
        dispatch({ type: 'SET_ERROR', payload: errorMsg })
        console.error('Erro na API:', err)
      } finally {
        dispatch({ type: 'SET_TYPING', payload: false })
      }
    },
    [mode]
  )

  const clearMessages = useCallback(() => {
    dispatch({ type: 'CLEAR_MESSAGES' })
  }, [])

  return { sendMessage, clearMessages }
}

// ============================================================================
// EXPONENTIAL BACKOFF - Retry Automático
// ============================================================================

async function callWithExponentialBackoff(
  fn,
  maxRetries = 5,
  initialDelayMs = 1000
) {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn()
    } catch (error) {
      // Se for erro 429 (Too Many Requests), retry com backoff
      if (error.status === 429 && attempt < maxRetries - 1) {
        const delay = initialDelayMs * Math.pow(2, attempt)
        await new Promise((resolve) => setTimeout(resolve, delay))
        continue
      }
      throw error
    }
  }
}

// ============================================================================
// COMPONENTES
// ============================================================================

function ChatMessage({ message }) {
  const isUser = message.role === 'user'

  return (
    <div className={`mb-6 flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`rounded-2xl px-5 py-4 max-w-2xl transition-all duration-200 ${
          isUser
            ? 'bg-zinc-800 text-zinc-50 border border-zinc-700'
            : 'bg-zinc-900/50 text-zinc-100 border border-zinc-800/50 backdrop-blur-sm'
        }`}
      >
        <ReactMarkdown
          className="prose prose-invert max-w-none text-sm leading-relaxed [&_p]:mb-3 [&_ul]:my-2 [&_li]:my-1"
          components={{
            code: ({ node, inline, className, children, ...props }) => (
              <code
                className={`${
                  inline
                    ? 'bg-zinc-800 px-2 py-1 rounded text-zinc-300'
                    : 'block bg-zinc-950 p-4 rounded-lg overflow-x-auto my-2'
                }`}
                {...props}
              >
                {children}
              </code>
            ),
            strong: ({ node, children }) => (
              <strong className="font-semibold text-zinc-50">{children}</strong>
            ),
          }}
        >
          {message.content}
        </ReactMarkdown>
      </div>
    </div>
  )
}

function ChatContainer({ messages, isTyping }) {
  const endOfMessagesRef = useRef(null)

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  return (
    <div className="flex-grow overflow-y-auto bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 p-6 lg:p-8">
      <div className="mx-auto max-w-screen-xl">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-6 py-16">
            <div className="rounded-full bg-zinc-800/50 p-4 ring-1 ring-zinc-700/50">
              <MessageCircle className="h-12 w-12 text-zinc-400" />
            </div>
            <div className="text-center">
              <p className="text-lg font-semibold text-zinc-200 mb-2">
                Bem-vindo ao Matheus PRO
              </p>
              <p className="text-sm text-zinc-500">
                Escolha um modo de consultoria acima para começar
              </p>
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg, idx) => (
              <ChatMessage key={idx} message={msg} />
            ))}
            {isTyping && (
              <div className="mb-6 flex justify-start">
                <div className="flex items-center gap-3 rounded-2xl border border-zinc-800/50 bg-zinc-900/50 px-5 py-4 backdrop-blur-sm">
                  <div className="flex gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-zinc-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="h-2 w-2 rounded-full bg-zinc-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="h-2 w-2 rounded-full bg-zinc-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                  <span className="text-sm text-zinc-400">Consultoria em andamento...</span>
                </div>
              </div>
            )}
          </>
        )}
        <div ref={endOfMessagesRef} />
      </div>
    </div>
  )
}

function InputBar({ onSend, isDisabled, modes, currentMode }) {
  const [input, setInput] = useState('')
  const [isSending, setIsSending] = useState(false)
  const inputRef = useRef(null)

  const handleSend = async () => {
    if (!input.trim()) return

    setIsSending(true)
    await onSend(input)
    setInput('')
    setIsSending(false)
    inputRef.current?.focus()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const modeIcon = modes[currentMode]?.icon || MessageCircle

  return (
    <div className="border-t border-zinc-800/50 bg-zinc-950/80 backdrop-blur-lg">
      <div className="mx-auto max-w-screen-xl px-6 lg:px-8 py-6">
        <div className="flex gap-3 items-end">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isDisabled || isSending}
            placeholder="Faça sua pergunta sobre consultoria gastronômica..."
            rows="1"
            className="flex-1 rounded-xl border border-zinc-800 bg-zinc-900/50 px-4 py-3 text-sm text-zinc-100 placeholder-zinc-500 transition-all duration-200 focus:border-zinc-700 focus:bg-zinc-900 focus:ring-1 focus:ring-zinc-700/50 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed resize-none max-h-32"
            style={{ minHeight: '44px' }}
          />
          <button
            onClick={handleSend}
            disabled={isDisabled || isSending || !input.trim()}
            className="flex items-center justify-center h-11 w-11 rounded-xl bg-zinc-800 text-zinc-100 transition-all duration-200 hover:bg-zinc-700 active:scale-95 disabled:opacity-50 disabled:hover:bg-zinc-800 disabled:cursor-not-allowed flex-shrink-0"
            aria-label="Enviar mensagem"
          >
            {isSending ? (
              <Loader className="h-5 w-5 animate-spin" />
            ) : (
              <Send className="h-5 w-5" />
            )}
          </button>
        </div>
        <p className="text-xs text-zinc-500 mt-2">
          Use <kbd className="px-1.5 py-0.5 bg-zinc-900 border border-zinc-700 rounded text-zinc-400">Shift + Enter</kbd> para nova linha
        </p>
      </div>
    </div>
  )
}

function ModeSelector({ selectedMode, onModeChange, modes, isOpen, onToggle, onClose }) {
  return (
    <div className="relative inline-block w-full sm:w-auto">
      <button
        onClick={onToggle}
        className="w-full sm:w-auto flex items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-900/50 px-4 py-2.5 text-sm font-medium text-zinc-100 transition-all duration-200 hover:border-zinc-700 hover:bg-zinc-800/50 focus:ring-1 focus:ring-zinc-700/50 focus:outline-none"
      >
        <span className="flex items-center gap-2">
          {modes[selectedMode] && (
            <>
              {modes[selectedMode].icon && 
                modes[selectedMode].icon({ className: 'h-4 w-4' })}
              <span>{modes[selectedMode].name}</span>
            </>
          )}
        </span>
        <Menu className="h-4 w-4 text-zinc-400" />
      </button>

      {isOpen && (
        <div className="absolute left-0 top-full mt-2 w-full sm:w-64 rounded-xl border border-zinc-800 bg-zinc-900 shadow-lg shadow-black/20 p-1 z-50">
          {Object.entries(modes).map(([key, mode]) => {
            const IconComponent = mode.icon
            return (
              <button
                key={key}
                onClick={() => {
                  onModeChange(key)
                  onClose()
                }}
                className={`w-full text-left rounded-lg px-3 py-3 transition-all duration-200 ${
                  selectedMode === key
                    ? 'bg-zinc-800 text-zinc-50'
                    : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-100'
                }`}
              >
                <div className="flex items-center gap-3">
                  {IconComponent && <IconComponent className="h-4 w-4" />}
                  <div>
                    <p className="text-sm font-medium">{mode.name}</p>
                    <p className="text-xs text-zinc-500">{mode.description}</p>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      )}

      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={onClose}
        />
      )}
    </div>
  )
}

// ============================================================================
// COMPONENTE PRINCIPAL - APP
// ============================================================================

function App() {
  const [state, dispatch] = useReducer(appReducer, initialState)
  const { messages, isTyping, error, selectedMode, isMenuOpen } = state
  const { sendMessage, clearMessages } = useGemini(selectedMode, dispatch)
  const memoModes = useMemo(() => MODES, [])

  const handleModeChange = (newMode) => {
    dispatch({ type: 'SET_MODE', payload: newMode })
  }

  return (
    <div className="flex h-screen flex-col bg-zinc-950 text-zinc-100">
      {/* HEADER */}
      <header className="border-b border-zinc-800/50 bg-zinc-950/80 backdrop-blur-lg sticky top-0 z-40">
        <div className="mx-auto max-w-screen-xl px-6 lg:px-8 py-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-zinc-800 ring-1 ring-zinc-700/50">
                <ChefHat className="h-6 w-6 text-zinc-200" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-zinc-50">
                  Matheus PRO
                </h1>
                <p className="text-xs text-zinc-500">Consultoria Gastronômica Inteligente</p>
              </div>
            </div>

            {/* Controls */}
            <div className="flex flex-col sm:flex-row gap-3">
              <ModeSelector
                selectedMode={selectedMode}
                onModeChange={handleModeChange}
                modes={memoModes}
                isOpen={isMenuOpen}
                onToggle={() => dispatch({ type: 'TOGGLE_MENU' })}
                onClose={() => dispatch({ type: 'CLOSE_MENU' })}
              />
              <button
                onClick={() => {
                  clearMessages()
                  dispatch({ type: 'CLEAR_MESSAGES' })
                }}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-800 bg-zinc-900/50 text-sm font-medium text-zinc-300 transition-all duration-200 hover:border-zinc-700 hover:bg-zinc-800/50 focus:ring-1 focus:ring-zinc-700/50 focus:outline-none"
              >
                <X className="h-4 w-4" />
                <span>Nova conversa</span>
              </button>
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="mt-4 flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 animate-in fade-in slide-in-from-top-2">
              <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-red-300">Erro na consultoria</p>
                <p className="text-xs text-red-400/80 mt-1">{error}</p>
              </div>
              <button
                onClick={() => dispatch({ type: 'SET_ERROR', payload: null })}
                className="text-red-400/60 hover:text-red-400 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Chat Area */}
      <ChatContainer messages={messages} isTyping={isTyping} />

      {/* Input */}
      <InputBar 
        onSend={sendMessage} 
        isDisabled={isTyping}
        modes={memoModes}
        currentMode={selectedMode}
      />
    </div>
  )
}

export default App