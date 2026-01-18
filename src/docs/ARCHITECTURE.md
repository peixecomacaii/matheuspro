// ============================================================================
// DIAGRAMA DE ARQUITETURA - Data Layer + Gemini API
// ============================================================================
// Arquivo: src/docs/ARCHITECTURE.md

# 🏗️ Arquitetura da Camada de Dados

## 📊 Diagrama Geral do Sistema

```
┌─────────────────────────────────────────────────────────────────┐
│                   APLICAÇÃO REACT (Frontend)                    │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    Componentes UI                        │   │
│  │  (App.jsx, ConsultationForm, ContentLibrary, etc)      │   │
│  └────────────────┬────────────────────────────────────────┘   │
│                   │ useGeminiConsultation()                     │
│  ┌────────────────▼────────────────────────────────────────┐   │
│  │         Custom Hooks (React Hooks)                      │   │
│  │  - useGeminiConsultation()                              │   │
│  │  - useProfileData()                                     │   │
│  │  - useContentLibrary()                                  │   │
│  └────────────────┬────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                     │
        ┌────────────┴────────────────┐
        │                             │
        ▼                             ▼
┌──────────────────────┐    ┌──────────────────────┐
│  Gemini Service      │    │ Database Service     │
│  - generateWithGemini│    │ - savePublicContent  │
│  - chatWithGemini    │    │ - getPublicContent   │
│  - Rate Limiting     │    │ - getAllPublicContent│
│  - Batch Processing  │    │ - saveUserProfile    │
│  - Response handling │    │ - addPromptToHistory │
└──────────────────────┘    │ - saveGlobalSettings │
        │                   └──────────────────────┘
        │                             │
        │    ┌────────────────────────┤
        │    │                        │
        ▼    ▼                        ▼
┌──────────────────────────────────────────────────────────────────┐
│           Firebase Config & Auth (firebaseConfig.js)             │
│                                                                   │
│  - authenticateAnonymously()                                     │
│  - getCurrentUserId()                                            │
│  - signInWithCustomToken()                                       │
└──────────────────────┬──────────────────────────────────────────┘
                       │
        ┌──────────────┴───────────────┐
        │                              │
        ▼                              ▼
┌────────────────────────┐    ┌────────────────────────┐
│   Gemini API           │    │  Firestore Database    │
│   (Google Cloud)       │    │  (Google Firebase)     │
│                        │    │                        │
│ Models:                │    │ Collections:           │
│ - gemini-2.5-flash     │    │ - content (public)     │
│ - Multi-language       │    │ - profiles (private)   │
│ - Temperature, topP    │    │ - prompts (private)    │
│ - Token counting       │    │ - settings             │
│ - Rate limiting        │    │                        │
└────────────────────────┘    └────────────────────────┘
```

## 🔄 Fluxo de Dados: Geração e Salvamento

```
User Interaction (ComponentUI)
        │
        ▼
Input Validation
        │
        ├─ Verifica: prompt não vazio
        ├─ Verifica: mode válido
        ├─ Verifica: autenticação
        └─ Rejeta se inválido ──► Error Message
        │
        ▼
generateAndSaveContent()
        │
        ├─┐
        │ ├─► Verificar Rate Limit
        │ │   └─ Se excedido: throw Error
        │ │
        │ ├─► Validar Input
        │ │   └─ Schema validation (jest)
        │ │
        │ └─► generateWithGemini()
        │     └─ Construir request
        │     └─ Chamar Gemini API
        │     └─ Processar resposta
        │     └─ Contar tokens
        │
        ▼
saveGeminiResponseWithHistory() [Batch Transaction]
        │
        ├─┐ Transação Atômica:
        │ │
        │ ├─► Documento 1: Content Público
        │ │   ├─ id, title, content
        │ │   ├─ geminiResponse (tokens, model)
        │ │   ├─ mode, authorId
        │ │   └─ metadata (tags, timestamps)
        │ │   
        │ │   Saved to: /artifacts/{appId}/public/data/content/{id}
        │ │
        │ ├─► Documento 2: Prompt Privado
        │ │   ├─ id, text, mode
        │ │   ├─ response (contentId)
        │ │   ├─ tokensUsed, duration
        │ │   └─ timestamp
        │ │   
        │ │   Saved to: /artifacts/{appId}/users/{userId}/prompts/{id}
        │ │
        │ └─► Documento 3: Atualizar Profile
        │     ├─ metadata.totalPrompts (+1)
        │     ├─ metadata.updatedAt
        │     └─ promptHistory array update
        │     
        │     Updated to: /artifacts/{appId}/users/{userId}/profiles/{userId}
        │
        ▼
Return Success
        │
        ├─ contentId, promptId
        ├─ Salvo em Firestore
        └─ UI atualiza com resultado
```

## 📁 Estrutura de Paths do Firestore

```
artifacts/
│
├─ {appId}/
│  │
│  ├─ public/
│  │  └─ data/
│  │     │
│  │     ├─ content/
│  │     │  ├─ content_1705514123456_abc123
│  │     │  │  ├─ id: "content_1705514123456_abc123"
│  │     │  │  ├─ title: "Estratégia de Preços"
│  │     │  │  ├─ content: "# Menu...\n\nRecomendações..."
│  │     │  │  ├─ geminiResponse: { model, tokens, etc }
│  │     │  │  ├─ mode: "SALES"
│  │     │  │  ├─ authorId: "user_xyz"
│  │     │  │  └─ metadata: { createdAt, tags, version }
│  │     │  │
│  │     │  └─ content_1705514456789_def456
│  │     │     └─ ... (outro documento)
│  │     │
│  │     └─ settings/
│  │        └─ global
│  │           ├─ appVersion: "1.2.3"
│  │           ├─ featureFlags: { ... }
│  │           ├─ geminiConfig: { temp, maxTokens }
│  │           └─ metadata: { updatedAt, updatedBy }
│  │
│  └─ users/
│     │
│     ├─ user_abc123xyz789/
│     │  │
│     │  ├─ profiles/
│     │  │  └─ user_abc123xyz789
│     │  │     ├─ id: "user_abc123xyz789"
│     │  │     ├─ displayName: "João Silva"
│     │  │     ├─ email: "joao@exemplo.com"
│     │  │     ├─ preferences: { model, language, theme }
│     │  │     ├─ promptHistory: [contentIds...]
│     │  │     └─ metadata: { totalPrompts, createdAt, etc }
│     │  │
│     │  ├─ prompts/
│     │  │  ├─ prompt_1705514123456_ghi789
│     │  │  │  ├─ id: "prompt_1705514123456_ghi789"
│     │  │  │  ├─ text: "Qual é a melhor estratégia?"
│     │  │  │  ├─ mode: "SALES"
│     │  │  │  ├─ timestamp: Timestamp(...)
│     │  │  │  ├─ tokensUsed: 1280
│     │  │  │  └─ response: { contentId, text, modelVersion }
│     │  │  │
│     │  │  └─ prompt_1705514456789_jkl012
│     │  │     └─ ... (outro documento)
│     │  │
│     │  └─ settings/
│     │     └─ user_abc123xyz789
│     │        ├─ uiPreferences: { sidebar, fontSize }
│     │        ├─ notificationSettings: { email, push }
│     │        └─ privacySettings: { shareProfile, analytics }
│     │
│     └─ user_def456uvw123/
│        └─ ... (outro utilizador)
│
└─ {outraApp}/
   └─ ... (outra instância da app)
```

## 🔐 Fluxo de Segurança e Autenticação

```
Browser/App Inicia
        │
        ▼
firebaseConfig.js é carregado
        │
        ├─► initializeApp(config)
        ├─► initializeFirestore(firebaseApp, options)
        ├─► getAuth(firebaseApp)
        └─► Emulators conectados (se DEV)
        │
        ▼
App chama authenticateAnonymously()
        │
        ├─► signInAnonymously(auth)
        │   └─ Firebase gera UID único
        │   └─ Token de autenticação retornado
        │
        ▼
User.uid armazenado em auth.currentUser
        │
        ├─ getCurrentUserId() retorna UID
        ├─ Todas operações usam este UID
        └─ Firebase valida em cada requisição
        │
        ▼
Operação no Firestore
        │
        ├─► Firestore Security Rules validam:
        │   ├─ request.auth.uid existe?
        │   ├─ Acesso a /public/data? (read: true, write: auth != null)
        │   └─ Acesso a /users/{userId}? (auth.uid == userId)
        │
        ├─ Se validado ✓ → Operação permitida
        ├─ Se falhar ✗ → Error 403 (Permission Denied)
        │
        ▼
Response retorna para App
```

## 🎯 Validação de Dados: Schema Validation Flow

```
Dados do Utilizador
        │
        ▼
Função Service (savePublicContent, etc)
        │
        ├─ Construir documento
        ├─ Adicionar metadados
        └─ Chamar validateContentData()
        │
        ▼
Validação Schema (types/schema.js)
        │
        ├─ Verificar campos obrigatórios
        ├─ Verificar tipos de dados
        ├─ Verificar enums (SALES | TECHNICAL | MARKETING)
        └─ Coletar erros
        │
        ├─ isValid = true ──► Prosseguir
        │
        └─ isValid = false ──► Retornar errors[]
                               └─ App mostra erros ao utilizador
```

## 🚀 Rate Limiting Architecture

```
User faz requisição à Gemini API
        │
        ▼
generateWithGemini() ou chatWithGemini()
        │
        ├─► rateLimiter.checkLimit(userId)
        │   │
        │   ├─ Obter timestamp atual
        │   ├─ Obter requests do utilizador na janela
        │   ├─ Filtrar requests expiradas
        │   │
        │   ├─ Se: requisições < máximo
        │   │   ├─ Adicionar novo request
        │   │   └─ Retornar remaining count
        │   │
        │   └─ Se: requisições >= máximo
        │       ├─ Calcular tempo de espera
        │       └─ Throw Error("Rate limit excedido...")
        │
        ▼
Continua com Gemini API (se limit OK)
```

## 📊 Tipos de Dados Principais

```
┌─────────────────────────────────────────────────────────────┐
│ Content (Público)                                            │
├─────────────────────────────────────────────────────────────┤
│ id: string (unique)                                         │
│ title: string                                               │
│ content: string (markdown)                                  │
│ geminiResponse: {                                           │
│   model: string                                             │
│   promptTokenCount: number                                  │
│   candidatesTokenCount: number                              │
│   totalTokens: number                                       │
│ }                                                           │
│ mode: "SALES" | "TECHNICAL" | "MARKETING"                 │
│ authorId: string (userId)                                  │
│ metadata: {                                                 │
│   createdAt: Timestamp                                      │
│   updatedAt: Timestamp                                      │
│   version: number                                           │
│   tags: string[]                                            │
│   isPublished: boolean                                      │
│ }                                                           │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ Profile (Privado)                                            │
├─────────────────────────────────────────────────────────────┤
│ id: string (userId)                                         │
│ displayName: string                                         │
│ email: string                                               │
│ preferences: {                                              │
│   model: string                                             │
│   language: "pt-PT" | "en-US" | etc                        │
│   theme: "dark" | "light"                                  │
│   notifications: boolean                                    │
│ }                                                           │
│ promptHistory: string[] (contentIds)                        │
│ metadata: {                                                 │
│   createdAt: Timestamp                                      │
│   updatedAt: Timestamp                                      │
│   lastLogin: Timestamp                                      │
│   totalPrompts: number                                      │
│ }                                                           │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ Prompt (Privado)                                             │
├─────────────────────────────────────────────────────────────┤
│ id: string (unique)                                         │
│ text: string                                                │
│ mode: "SALES" | "TECHNICAL" | "MARKETING"                 │
│ timestamp: Timestamp                                        │
│ model: string                                               │
│ tokensUsed: number                                          │
│ duration: number (milliseconds)                             │
│ response: {                                                 │
│   contentId: string                                         │
│   text: string                                              │
│   modelVersion: string                                      │
│ }                                                           │
└─────────────────────────────────────────────────────────────┘
```

## 🔗 Relacionamentos Entre Entidades

```
User Profile (1)
    │
    ├─ promptHistory[] (Many)
    │   └─ referencia Content.id
    │
    └─ settings (1)
        └─ preferências privadas

Content (Público)
    │
    ├─ authorId → referencia User.id
    │
    ├─ geminiResponse
    │   └─ detalhes da chamada API
    │
    └─ metadata.tags
        └─ categorização

Prompt (Privado)
    │
    ├─ mode → mesmo que Content.mode
    │
    └─ response.contentId → referencia Content.id
```

## 📈 Operações CRUD

### CREATE
```
Dados → Validar Schema → savegemiResponse() → Firestore (set)
```

### READ
```
Firestore (get) → Retornar dados → Cache local (opcional)
```

### UPDATE
```
Dados → Validar Schema → updateDoc() → Firestore (update)
```

### DELETE
```
deleteDoc() → Firestore (remove)
```

## ⚡ Optimizações

```
1. Filtragem em Memória
   ├─ getDocs() sem limit
   ├─ Filtrar localmente com JavaScript
   └─ Evita índices complexos no Firestore

2. Batch Transactions
   ├─ saveGeminiResponseWithHistory()
   ├─ Múltiplas operações em uma transação
   └─ Garante consistência

3. Rate Limiting Local
   ├─ Verificar antes de chamar API
   ├─ Economiza quota
   └─ Melhor UX

4. Cache (Futuro)
   ├─ localStorage para dados frequentes
   ├─ IndexedDB para documentos grandes
   └─ Service Worker para offline
```

---

**Atualizado**: 18 de Janeiro de 2026  
**Versão**: 1.0.0
