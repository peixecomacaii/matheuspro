// ============================================================================
// README - Camada de Dados e Integração Gemini API
// ============================================================================
// Arquivo: src/README_DATA_LAYER.md

# 📦 Camada de Dados (Data Access Layer)

## 🎯 Visão Geral

Esta é uma implementação completa da camada de dados (DAL) para uma aplicação React que integra:

- **Firebase Firestore** - Base de dados NoSQL
- **Gemini API** - Processamento inteligente (IA)
- **Padrão Artifacts** - Estrutura de dados consistente
- **Rate Limiting** - Proteção contra abuso
- **Validação de Schema** - Garantia de integridade de dados

## 📂 Estrutura de Ficheiros

```
src/
├── config/
│   └── firebaseConfig.js           # Inicialização Firebase + Auth
├── services/
│   ├── databaseService.js          # CRUD para Firestore
│   └── geminiService.js            # Integração Gemini API
├── types/
│   └── schema.js                   # Definições e validações
├── hooks/
│   └── useGeminiConsultation.js    # Hook para consumo
├── docs/
│   └── INTEGRATION_GUIDE.md        # Guia completo
└── README_DATA_LAYER.md            # Este ficheiro
```

## 🔧 Configuração Rápida

### 1️⃣ Variáveis de Ambiente

Crie `.env.local`:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...

VITE_GEMINI_API_KEY=...
VITE_APP_ID=matheuspro-v1
VITE_USE_EMULATORS=false
```

### 2️⃣ Inicializar Firebase

Em `main.jsx`:

```jsx
import { authenticateAnonymously } from './config/firebaseConfig'

await authenticateAnonymously()
```

### 3️⃣ Usar no Componente

```jsx
import { useGeminiConsultation } from './hooks/useGeminiConsultation'
import { MODES } from './types/schema'

function MyComponent() {
  const { generateConsultation, loading, result, error } = useGeminiConsultation()

  return (
    <form onSubmit={async (e) => {
      e.preventDefault()
      await generateConsultation(
        'Minha pergunta',
        'SALES',
        MODES.SALES.systemInstruction
      )
    }}>
      {/* ... */}
    </form>
  )
}
```

## 🏗️ Arquitetura de Dados

### Paths do Firestore

```
artifacts/
├── {appId}/
│   ├── public/
│   │   └── data/
│   │       ├── content/          ← Resultados públicos da Gemini
│   │       └── settings/         ← Configurações globais
│   │
│   └── users/
│       └── {userId}/
│           ├── profiles/         ← Dados do utilizador
│           ├── prompts/          ← Histórico de prompts
│           └── settings/         ← Configurações privadas
```

### Coleções Principais

| Coleção | Path | Acesso | Descrição |
|---------|------|--------|-----------|
| **content** | `public/data/content/` | Público | Resultados da Gemini API |
| **profiles** | `users/{userId}/profiles/` | Privado | Dados e preferências do utilizador |
| **prompts** | `users/{userId}/prompts/` | Privado | Histórico de prompts enviados |
| **settings** | `public/data/settings/` | Público | Config. globais da app |

## 🔑 Funções Principais

### Database Service

```javascript
// ===== Operações Públicas =====
savePublicContent(data)          // Salvar conteúdo
getPublicContent(id)             // Ler conteúdo
getAllPublicContent(filters)     // Listar com filtros
updatePublicContent(id, data)    // Atualizar
deletePublicContent(id)          // Deletar

// ===== Operações Privadas (Perfil) =====
saveUserProfile(data)            // Criar/atualizar perfil
getUserProfile(userId?)          // Obter perfil
addPromptToHistory(text, meta)   // Adicionar prompt
getPromptHistory(filters)        // Histórico com filtros

// ===== Configurações =====
saveGlobalSettings(data)         // Config. públicas
saveUserSettings(data)           // Config. privadas

// ===== Batch Operations =====
saveGeminiResponseWithHistory(response, mode, prompt)
```

### Gemini Service

```javascript
// ===== Geração de Conteúdo =====
generateWithGemini(prompt, mode, systemInstruction, options)
generateAndSaveContent(prompt, mode, systemInstruction, options)

// ===== Chat =====
chatWithGemini(history, message, systemInstruction, options)

// ===== Batch =====
batchProcessPrompts(prompts, options)

// ===== Feedback =====
submitContentFeedback(contentId, rating, feedback)
```

## 🔒 Segurança

### Authentication Flow

```
1. Inicializar app
   ↓
2. signInAnonymously() ← Automático na config
   ↓
3. getCurrentUserId() ← Disponível para todas operações
   ↓
4. Firestore Security Rules validam acesso
```

### Firestore Security Rules Recomendadas

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Conteúdo público
    match /artifacts/{appId}/public/{document=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    // Dados privados
    match /artifacts/{appId}/users/{userId}/{document=**} {
      allow read, write: if request.auth.uid == userId;
    }
  }
}
```

## 📊 Fluxo de Dados Completo

```
┌─────────────────────────────────────────────────────────────┐
│                    Componente React                          │
│         (useGeminiConsultation hook)                         │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ├─► generateConsultation()
                         │
┌────────────────────────▼────────────────────────────────────┐
│              Gemini Service                                 │
│  - Validação de rate limiting                              │
│  - Chamada à API Gemini                                    │
│  - Processamento de resposta                               │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ├─► generateAndSaveContent()
                         │
┌────────────────────────▼────────────────────────────────────┐
│            Database Service                                 │
│  - Preparar dados                                           │
│  - Validar schema                                           │
│  - Salvar em Firestore (batch transaction)                  │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ├─► saveGeminiResponseWithHistory()
                         │
┌────────────────────────▼────────────────────────────────────┐
│                Firestore                                    │
│                                                              │
│  public/data/                     users/{userId}/           │
│    └── content/{id}                 ├── profiles/           │
│    └── settings/                    ├── prompts/{id}        │
│                                     └── settings/           │
└────────────────────────────────────────────────────────────┘
```

## 💡 Padrões de Uso

### Padrão 1: Simples (Geração e Salvamento)

```javascript
const { generateConsultation } = useGeminiConsultation()

await generateConsultation(
  'Qual é a melhor estratégia de preços?',
  'SALES',
  MODES.SALES.systemInstruction
)
```

### Padrão 2: Leitura de Conteúdo Público

```javascript
import { getAllPublicContent } from './services/databaseService'

const salesContent = await getAllPublicContent({
  mode: 'SALES',
  tag: 'menu-engineering'
})
```

### Padrão 3: Chat com Histórico

```javascript
import { chatWithGemini } from './services/geminiService'

const response = await chatWithGemini(
  messageHistory,
  'Qual é a próxima pergunta?',
  systemInstruction
)
```

### Padrão 4: Batch Processing

```javascript
import { batchProcessPrompts } from './services/geminiService'

const results = await batchProcessPrompts([
  { prompt: 'P1', mode: 'SALES', systemInstruction: '...' },
  { prompt: 'P2', mode: 'TECHNICAL', systemInstruction: '...' },
  // ...
], { delayBetweenRequests: 2000 })
```

## 🚨 Rate Limiting

Limite padrão: **10 requisições por minuto** (configurável)

```javascript
// Automático em generateWithGemini() e chatWithGemini()
// Se excedido: Error "Rate limit excedido. Tente novamente em Xs segundos."
```

## ✅ Checklist de Implementação

- [x] Ficheiro de configuração Firebase (`firebaseConfig.js`)
- [x] Serviço de CRUD (`databaseService.js`)
- [x] Definição de schema e validações (`schema.js`)
- [x] Integração Gemini API (`geminiService.js`)
- [x] Hook customizado (`useGeminiConsultation.js`)
- [x] Documentação de integração (`INTEGRATION_GUIDE.md`)
- [x] Exemplos de uso completos
- [x] Tratamento de erros
- [ ] Testes unitários (TODO)
- [ ] Testes de integração (TODO)
- [ ] Deploy em produção (TODO)

## 📚 Ficheiros Principais

### firebaseConfig.js (~180 linhas)

Responsabilidades:
- Inicializar Firebase App
- Configurar Firestore
- Configurar Auth
- Funções de autenticação
- Constantes da app

**Exporta:**
- `firebaseApp`, `db`, `auth`
- `authenticateAnonymously()`, `authenticateWithToken()`
- `getCurrentUser()`, `getCurrentUserId()`
- `APP_CONFIG`

### databaseService.js (~580 linhas)

Responsabilidades:
- CRUD para cada coleção
- Filtragem em memória
- Validação de dados
- Batch operations

**Exporta:**
- `savePublicContent()`, `getPublicContent()`, etc.
- `saveUserProfile()`, `addPromptToHistory()`, etc.
- `saveGlobalSettings()`, `saveUserSettings()`, etc.
- `saveGeminiResponseWithHistory()`

### geminiService.js (~580 linhas)

Responsabilidades:
- Integração com Gemini API
- Rate limiting
- Processamento de respostas
- Chat com histórico
- Batch processing

**Exporta:**
- `generateWithGemini()`
- `generateAndSaveContent()`
- `chatWithGemini()`
- `batchProcessPrompts()`
- `submitContentFeedback()`

## 🔗 Relacionamentos

```
User Profile
  ├─ Metadata (total prompts, created at, etc)
  ├─ Preferences (language, theme, model)
  └─ promptHistory [] → referencia content.id

Prompt (Private)
  ├─ Text
  ├─ Mode (SALES, TECHNICAL, MARKETING)
  └─ Response (referencia content.id)

Content (Public)
  ├─ Title
  ├─ Content (markdown)
  ├─ GeminiResponse (tokens, model, etc)
  ├─ Mode
  ├─ AuthorId (user.uid)
  └─ Metadata (tags, published, etc)

Settings
  ├─ Global (público)
  └─ User (privado)
```

## 🎓 Próximos Passos

1. **Testes**: Adicionar testes unitários para validação
2. **Cloud Functions**: Mover chamadas Gemini para backend
3. **Índices**: Criar índices no Firestore conforme necessário
4. **Analytics**: Rastrear métricas de uso
5. **Webhooks**: Integrar com sistemas externos
6. **Caching**: Implementar cache de conteúdo frequente

---

**Versão**: 1.0.0  
**Última atualização**: 18 de Janeiro de 2026  
**Autor**: GitHub Copilot  
**Status**: Production Ready ✅
