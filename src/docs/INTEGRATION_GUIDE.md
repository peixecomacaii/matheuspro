// ============================================================================
// GUIA DE INTEGRAÇÃO - Exemplos de Uso
// ============================================================================
// Arquivo: src/docs/INTEGRATION_GUIDE.md

# Guia de Integração: Camada de Dados + Gemini API

## 📋 Índice
1. [Configuração Inicial](#configuração-inicial)
2. [Operações de CRUD](#operações-de-crud)
3. [Integração Gemini](#integração-gemini)
4. [Exemplos Completos](#exemplos-completos)
5. [Tratamento de Erros](#tratamento-de-erros)

---

## Configuração Inicial

### 1. Variáveis de Ambiente

Crie um ficheiro `.env.local` na raiz do projeto:

\`\`\`env
# Firebase
VITE_FIREBASE_API_KEY=sua_api_key_aqui
VITE_FIREBASE_AUTH_DOMAIN=seu_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=seu_project_id
VITE_FIREBASE_STORAGE_BUCKET=seu_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=sender_id
VITE_FIREBASE_APP_ID=app_id

# Gemini API
VITE_GEMINI_API_KEY=sua_gemini_api_key

# Configuração da App
VITE_APP_ID=matheuspro-v1
VITE_USE_EMULATORS=false  # Ativar emuladores locais em desenvolvimento

# Modo
MODE=development
\`\`\`

### 2. Importar Configuração no main.jsx

\`\`\`jsx
import { firebaseApp, authenticateAnonymously } from './config/firebaseConfig'
import { initializeGemini } from './services/geminiService'

// Inicializar Firebase
await authenticateAnonymously()

// Inicializar Gemini
initializeGemini()

// Agora pode usar os serviços
\`\`\`

---

## Operações de CRUD

### Salvar Conteúdo Público

\`\`\`javascript
import { savePublicContent } from './services/databaseService'

const contentData = {
  id: 'content_123',
  title: 'Análise de Cardápio',
  content: '# Menu Analysis\n\nRecomendações estratégicas...',
  geminiResponse: {
    model: 'gemini-2.5-flash-preview-09-2025',
    promptTokenCount: 256,
    candidatesTokenCount: 1024,
    totalTokens: 1280,
  },
  mode: 'SALES',
  authorId: 'user_abc123',
  metadata: {
    tags: ['menu', 'pricing', 'sales'],
    isPublished: true,
  },
}

try {
  const saved = await savePublicContent(contentData)
  console.log('✓ Conteúdo salvo:', saved.id)
} catch (error) {
  console.error('✗ Erro:', error.message)
}
\`\`\`

### Ler Conteúdo Público

\`\`\`javascript
import { getPublicContent, getAllPublicContent } from './services/databaseService'

// Obter um conteúdo específico
const content = await getPublicContent('content_123')
console.log(content.title, content.content)

// Listar todos os conteúdos com filtros
const allContent = await getAllPublicContent({
  mode: 'SALES',
  authorId: 'user_abc123',
  tag: 'menu',
})
console.log(`Encontrados ${allContent.length} documentos`)
\`\`\`

### Atualizar Conteúdo

\`\`\`javascript
import { updatePublicContent } from './services/databaseService'

await updatePublicContent('content_123', {
  title: 'Análise Atualizada',
  metadata: {
    tags: ['menu', 'pricing', 'sales', 'updated'],
  },
})
console.log('✓ Conteúdo atualizado')
\`\`\`

### Deletar Conteúdo

\`\`\`javascript
import { deletePublicContent } from './services/databaseService'

await deletePublicContent('content_123')
console.log('✓ Conteúdo deletado')
\`\`\`

---

## Perfil do Utilizador

### Salvar/Atualizar Perfil

\`\`\`javascript
import { saveUserProfile } from './services/databaseService'

const profileData = {
  displayName: 'João Silva',
  email: 'joao@exemplo.com',
  preferences: {
    model: 'gemini-2.5-flash-preview-09-2025',
    language: 'pt-PT',
    theme: 'dark',
    notifications: true,
  },
  promptHistory: [],
}

const profile = await saveUserProfile(profileData)
console.log('✓ Perfil salvo para:', profile.id)
\`\`\`

### Obter Perfil

\`\`\`javascript
import { getUserProfile } from './services/databaseService'

const profile = await getUserProfile()
console.log('Utilizador:', profile.displayName)
console.log('Prompts totais:', profile.metadata.totalPrompts)
\`\`\`

### Adicionar ao Histórico de Prompts

\`\`\`javascript
import { addPromptToHistory } from './services/databaseService'

const promptEntry = await addPromptToHistory(
  'Qual é a melhor estratégia de preço para um prato premium?',
  {
    mode: 'SALES',
    model: 'gemini-2.5-flash-preview-09-2025',
    tokensUsed: 1280,
    duration: 2500,
    response: {
      contentId: 'content_123',
      text: 'Resposta da Gemini...',
    },
  }
)
console.log('✓ Prompt adicionado:', promptEntry.id)
\`\`\`

### Obter Histórico de Prompts

\`\`\`javascript
import { getPromptHistory } from './services/databaseService'

// Obter últimos 20 prompts no modo SALES
const history = await getPromptHistory({
  mode: 'SALES',
  limit: 20,
})

history.forEach(prompt => {
  console.log(`[${prompt.mode}] ${prompt.text.substring(0, 50)}...`)
})
\`\`\`

---

## Configurações

### Salvar Configurações Globais

\`\`\`javascript
import { saveGlobalSettings } from './services/databaseService'

const globalSettings = {
  appVersion: '1.2.3',
  featureFlags: {
    enableGeminiIntegration: true,
    enableUserFeedback: true,
    maintenanceMode: false,
  },
  geminiConfig: {
    model: 'gemini-2.5-flash-preview-09-2025',
    temperature: 0.7,
    maxTokens: 2048,
    topP: 0.95,
  },
  rateLimit: {
    maxRequests: 10,
    windowMs: 60000,
  },
}

await saveGlobalSettings(globalSettings)
console.log('✓ Configurações globais salvas')
\`\`\`

### Salvar Configurações do Utilizador

\`\`\`javascript
import { saveUserSettings } from './services/databaseService'

const userSettings = {
  uiPreferences: {
    sidebarCollapsed: false,
    fontSize: 'medium',
    autoSave: true,
  },
  notificationSettings: {
    emailNotifications: true,
    pushNotifications: false,
    dailyDigest: true,
  },
  privacySettings: {
    shareProfilePublicly: false,
    allowAnalytics: true,
    dataRetention: 90,
  },
}

await saveUserSettings(userSettings)
console.log('✓ Configurações do utilizador salvas')
\`\`\`

---

## Integração Gemini

### Gerar Conteúdo com Gemini (Simples)

\`\`\`javascript
import { generateWithGemini } from './services/geminiService'

const response = await generateWithGemini(
  'Qual é a melhor estratégia de preços para um restaurante premium?',
  'SALES',
  'Você é um especialista em engenharia de cardápio...',
  {
    temperature: 0.7,
    maxOutputTokens: 2048,
  }
)

console.log('Resposta:', response.text)
console.log('Tokens usados:', response.totalTokens)
console.log('Tempo:', response.duration, 'ms')
\`\`\`

### Gerar e Salvar Automaticamente

\`\`\`javascript
import { generateAndSaveContent } from './services/geminiService'

const result = await generateAndSaveContent(
  'Qual é a melhor estratégia de preços?',
  'SALES',
  'Você é um especialista em engenharia de cardápio...',
  {
    title: 'Estratégia de Preços Premium',
    tags: ['menu-engineering', 'pricing'],
    category: 'SALES',
    updateProfile: true,
  }
)

console.log('Conteúdo salvo:', result.contentId)
console.log('Prompt registrado:', result.promptId)
console.log('Resposta:', result.response.text)
\`\`\`

### Chat com Histórico

\`\`\`javascript
import { chatWithGemini } from './services/geminiService'

const messageHistory = [
  { role: 'user', content: 'Olá, sou proprietário de um restaurante' },
  {
    role: 'assistant',
    content: 'Prazer conhecer! Como posso ajudá-lo com sua consultoria gastronômica?',
  },
]

const response = await chatWithGemini(
  messageHistory,
  'Quais são as tendências de preços em 2024?',
  'Você é um especialista em engenharia de cardápio...'
)

console.log('Assistente:', response.content)
console.log('Requisições restantes:', response.rateLimitRemaining)
\`\`\`

### Processar em Batch

\`\`\`javascript
import { batchProcessPrompts } from './services/geminiService'

const prompts = [
  {
    prompt: 'Estratégia de preços para prato premium?',
    mode: 'SALES',
    systemInstruction: 'Você é especialista em vendas...',
  },
  {
    prompt: 'Reação de Maillard em diferentes temperaturas?',
    mode: 'TECHNICAL',
    systemInstruction: 'Você é especialista em ciência dos alimentos...',
  },
  {
    prompt: 'Como posicionar um novo prato na marca?',
    mode: 'MARKETING',
    systemInstruction: 'Você é especialista em branding...',
  },
]

const results = await batchProcessPrompts(prompts, {
  delayBetweenRequests: 2000,
  updateProfile: true,
})

results.forEach(result => {
  if (result.success) {
    console.log(`✓ [${result.index}] ${result.data.contentId}`)
  } else {
    console.log(`✗ [${result.index}] ${result.error}`)
  }
})
\`\`\`

---

## Exemplos Completos

### Exemplo 1: React Hook para Geração de Conteúdo

\`\`\`jsx
import { useState } from 'react'
import { generateAndSaveContent } from '../services/geminiService'
import { MODES } from '../types/schema'

function useContentGenerator() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)

  const generateContent = async (prompt, mode, systemInstruction) => {
    setLoading(true)
    setError(null)

    try {
      const response = await generateAndSaveContent(
        prompt,
        mode,
        systemInstruction,
        { updateProfile: true }
      )
      setResult(response)
      return response
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return { loading, error, result, generateContent }
}

// Uso no componente
function ConsultationForm() {
  const { loading, error, generateContent } = useContentGenerator()
  const [prompt, setPrompt] = useState('')
  const [mode, setMode] = useState('SALES')

  const handleSubmit = async (e) => {
    e.preventDefault()
    await generateContent(prompt, mode, MODES[mode].systemInstruction)
    setPrompt('')
  }

  return (
    <form onSubmit={handleSubmit}>
      <textarea value={prompt} onChange={e => setPrompt(e.target.value)} />
      <select value={mode} onChange={e => setMode(e.target.value)}>
        {Object.keys(MODES).map(m => (
          <option key={m} value={m}>
            {MODES[m].name}
          </option>
        ))}
      </select>
      <button type="submit" disabled={loading}>
        {loading ? 'Gerando...' : 'Gerar Consultoria'}
      </button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </form>
  )
}
\`\`\`

### Exemplo 2: Listar Conteúdo com Filtros

\`\`\`jsx
import { useState, useEffect } from 'react'
import { getAllPublicContent } from '../services/databaseService'

function ContentLibrary() {
  const [contents, setContents] = useState([])
  const [filters, setFilters] = useState({ mode: '', tag: '' })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadContents()
  }, [filters])

  const loadContents = async () => {
    setLoading(true)
    try {
      const data = await getAllPublicContent({
        mode: filters.mode || undefined,
        tag: filters.tag || undefined,
      })
      setContents(data)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div>
        <select
          value={filters.mode}
          onChange={e => setFilters({ ...filters, mode: e.target.value })}
        >
          <option value="">Todos os modos</option>
          <option value="SALES">Vendas</option>
          <option value="TECHNICAL">Técnico</option>
          <option value="MARKETING">Marketing</option>
        </select>
      </div>

      {loading ? (
        <p>Carregando...</p>
      ) : (
        <ul>
          {contents.map(content => (
            <li key={content.id}>
              <h3>{content.title}</h3>
              <p>{content.content.substring(0, 200)}...</p>
              <small>Modo: {content.mode}</small>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
\`\`\`

---

## Tratamento de Erros

### Padrão de Tratamento Recomendado

\`\`\`javascript
async function safeOperation(operation) {
  try {
    return await operation()
  } catch (error) {
    if (error.message.includes('Rate limit')) {
      console.warn('⏳ Limite de requisições atingido. Aguarde...')
      // Mostrar mensagem ao utilizador
    } else if (error.message.includes('autenticado')) {
      console.error('🔐 Faça login para continuar')
      // Redirecionar para login
    } else if (error.message.includes('inválidos')) {
      console.error('⚠️ Dados inválidos:', error.message)
      // Mostrar validação
    } else {
      console.error('❌ Erro desconhecido:', error)
      // Mostrar erro genérico
    }
    throw error
  }
}

// Uso
try {
  const content = await safeOperation(() =>
    generateAndSaveContent(prompt, mode, systemInstruction)
  )
} catch (error) {
  // Tratamento já realizado acima
}
\`\`\`

---

## Estrutura de Diretórios

\`\`\`
src/
├── config/
│   └── firebaseConfig.js          # Configuração Firebase
├── services/
│   ├── databaseService.js         # CRUD operations
│   ├── geminiService.js           # Integração Gemini
│   └── errorHandler.js            # Tratamento centralizado
├── types/
│   └── schema.js                  # Definições e validações
├── hooks/
│   ├── useContentGenerator.js     # Hook para gerar conteúdo
│   ├── useProfileData.js          # Hook para perfil
│   └── usePromptHistory.js        # Hook para histórico
├── docs/
│   └── INTEGRATION_GUIDE.md       # Este ficheiro
├── App.jsx
└── main.jsx
\`\`\`

---

## Checklist de Implementação

- [ ] Configurar variáveis de ambiente (.env.local)
- [ ] Inicializar Firebase na aplicação
- [ ] Inicializar Gemini API
- [ ] Autenticar utilizador (anônimo ou custom token)
- [ ] Criar perfil do utilizador
- [ ] Testar geração de conteúdo simples
- [ ] Testar salva em Firestore
- [ ] Implementar UI para gerar conteúdo
- [ ] Implementar UI para listar conteúdos
- [ ] Adicionar tratamento de erros
- [ ] Testar rate limiting
- [ ] Documentar padrões da equipa
- [ ] Deploy em produção

---

**Última atualização**: 18 de Janeiro de 2026
**Versão**: 1.0.0
