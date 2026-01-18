// ============================================================================
// SCHEMA DEFINITIONS - Estrutura de Dados do Firestore
// ============================================================================
// Arquivo: src/types/schema.js
// Propósito: Documentação e validação da estrutura de coleções Firestore

/**
 * ============================================================================
 * ESTRUTURA: ARTIFACTS
 * ============================================================================
 * 
 * Caminho: /artifacts/{appId}/public/data/{collectionName}/{docId}
 * Acesso: Público (compartilhado entre todos os utilizadores)
 * 
 * Caminho: /artifacts/{appId}/users/{userId}/{collectionName}/{docId}
 * Acesso: Privado (restrito ao utilizador)
 */

// ============================================================================
// COLEÇÃO 1: CONTENT (Público)
// ============================================================================
/**
 * Caminho: /artifacts/{appId}/public/data/content/{docId}
 * Propósito: Armazenar resultados gerados pela Gemini API
 * 
 * Exemplo de documento:
 * {
 *   id: "content_1705514123456_abc123",
 *   title: "Estratégia de Preços para Menu Premium",
 *   content: "## Análise de Precificação\n\nRecomendações baseadas em análise BCG...",
 *   geminiResponse: {
 *     model: "gemini-2.5-flash-preview-09-2025",
 *     promptTokenCount: 256,
 *     candidatesTokenCount: 1024,
 *     totalTokens: 1280
 *   },
 *   mode: "SALES",
 *   authorId: "user_abc123xyz789",
 *   metadata: {
 *     createdAt: Timestamp(2024-01-18 10:30:00),
 *     updatedAt: Timestamp(2024-01-18 10:30:00),
 *     version: 1,
 *     tags: ["pricing", "menu-engineering", "sales"],
 *     isPublished: true
 *   }
 * }
 */
export const ContentSchema = {
  id: 'string (unique identifier)',
  title: 'string (título do conteúdo)',
  content: 'string (conteúdo em markdown)',
  geminiResponse: {
    model: 'string (modelo da IA usado)',
    promptTokenCount: 'number (tokens do prompt)',
    candidatesTokenCount: 'number (tokens da resposta)',
    totalTokens: 'number (total de tokens usados)',
  },
  mode: 'string (SALES | TECHNICAL | MARKETING)',
  authorId: 'string (UID do utilizador que gerou)',
  metadata: {
    createdAt: 'Timestamp (data de criação)',
    updatedAt: 'Timestamp (última atualização)',
    version: 'number (versão do documento)',
    tags: 'string[] (tags para busca)',
    isPublished: 'boolean (visibilidade pública)',
  },
}

// ============================================================================
// COLEÇÃO 2: PROFILES (Privado)
// ============================================================================
/**
 * Caminho: /artifacts/{appId}/users/{userId}/profiles/{userId}
 * Propósito: Dados e preferências do utilizador
 * 
 * Exemplo de documento:
 * {
 *   id: "user_abc123xyz789",
 *   displayName: "João Silva",
 *   email: "joao@exemplo.com",
 *   preferences: {
 *     model: "gemini-2.5-flash-preview-09-2025",
 *     language: "pt-PT",
 *     theme: "dark",
 *     notifications: true
 *   },
 *   promptHistory: [
 *     "content_1705514123456_abc123",
 *     "content_1705514456789_def456"
 *   ],
 *   metadata: {
 *     createdAt: Timestamp(2024-01-15 08:00:00),
 *     updatedAt: Timestamp(2024-01-18 10:30:00),
 *     lastLogin: Timestamp(2024-01-18 10:25:00),
 *     totalPrompts: 42
 *   }
 * }
 */
export const ProfileSchema = {
  id: 'string (UID do Firebase Auth)',
  displayName: 'string (nome de exibição)',
  email: 'string (email do utilizador)',
  preferences: {
    model: 'string (modelo preferido de IA)',
    language: 'string (idioma preferido: pt-PT, en-US, etc)',
    theme: 'string (dark | light)',
    notifications: 'boolean (habilitar notificações)',
  },
  promptHistory: 'string[] (array de IDs de content relacionados)',
  metadata: {
    createdAt: 'Timestamp (data de inscrição)',
    updatedAt: 'Timestamp (última atualização)',
    lastLogin: 'Timestamp (último acesso)',
    totalPrompts: 'number (contador de prompts enviados)',
  },
}

// ============================================================================
// COLEÇÃO 3: PROMPTS (Privado)
// ============================================================================
/**
 * Caminho: /artifacts/{appId}/users/{userId}/prompts/{docId}
 * Propósito: Histórico detalhado de prompts enviados (auditoria e análise)
 * 
 * Exemplo de documento:
 * {
 *   id: "prompt_1705514123456_ghi789",
 *   text: "Qual é a melhor estratégia de precificação para um restaurante premium?",
 *   mode: "SALES",
 *   timestamp: Timestamp(2024-01-18 10:30:00),
 *   model: "gemini-2.5-flash-preview-09-2025",
 *   tokensUsed: 1280,
 *   duration: 2500,
 *   response: {
 *     contentId: "content_1705514123456_abc123",
 *     text: "## Estratégia de Preços...",
 *     modelVersion: "v2.5.0"
 *   }
 * }
 */
export const PromptSchema = {
  id: 'string (unique identifier)',
  text: 'string (texto do prompt enviado)',
  mode: 'string (SALES | TECHNICAL | MARKETING)',
  timestamp: 'Timestamp (quando foi enviado)',
  model: 'string (modelo de IA usado)',
  tokensUsed: 'number (total de tokens na transação)',
  duration: 'number (tempo em ms para processar)',
  response: {
    contentId: 'string (ID do documento content gerado)',
    text: 'string (resposta da IA)',
    modelVersion: 'string (versão do modelo)',
  },
}

// ============================================================================
// COLEÇÃO 4: SETTINGS - PÚBLICAS (Público)
// ============================================================================
/**
 * Caminho: /artifacts/{appId}/public/data/settings/global
 * Propósito: Configurações globais da aplicação
 * 
 * Exemplo de documento:
 * {
 *   id: "global",
 *   appVersion: "1.2.3",
 *   featureFlags: {
 *     enableGeminiIntegration: true,
 *     enableUserFeedback: true,
 *     maintenanceMode: false
 *   },
 *   geminiConfig: {
 *     model: "gemini-2.5-flash-preview-09-2025",
 *     temperature: 0.7,
 *     maxTokens: 2048,
 *     topP: 0.95
 *   },
 *   rateLimit: {
 *     maxRequests: 10,
 *     windowMs: 60000
 *   },
 *   metadata: {
 *     updatedAt: Timestamp(2024-01-18 09:00:00),
 *     updatedBy: "admin_user_123"
 *   }
 * }
 */
export const GlobalSettingsSchema = {
  id: 'string ("global" - documento único)',
  appVersion: 'string (versão da aplicação)',
  featureFlags: {
    enableGeminiIntegration: 'boolean',
    enableUserFeedback: 'boolean',
    maintenanceMode: 'boolean',
  },
  geminiConfig: {
    model: 'string (modelo padrão)',
    temperature: 'number (0.0 - 2.0, criatividade)',
    maxTokens: 'number (máximo de tokens)',
    topP: 'number (0.0 - 1.0, diversidade)',
  },
  rateLimit: {
    maxRequests: 'number (requisições permitidas)',
    windowMs: 'number (janela de tempo em ms)',
  },
  metadata: {
    updatedAt: 'Timestamp (última atualização)',
    updatedBy: 'string (UID de quem atualizou)',
  },
}

// ============================================================================
// COLEÇÃO 5: SETTINGS - PRIVADAS (Privado)
// ============================================================================
/**
 * Caminho: /artifacts/{appId}/users/{userId}/settings/{userId}
 * Propósito: Configurações privadas do utilizador
 * 
 * Exemplo de documento:
 * {
 *   id: "user_abc123xyz789",
 *   uiPreferences: {
 *     sidebarCollapsed: false,
 *     fontSize: "medium",
 *     autoSave: true
 *   },
 *   notificationSettings: {
 *     emailNotifications: true,
 *     pushNotifications: false,
 *     dailyDigest: true
 *   },
 *   privacySettings: {
 *     shareProfilePublicly: false,
 *     allowAnalytics: true,
 *     dataRetention: 90
 *   },
 *   metadata: {
 *     updatedAt: Timestamp(2024-01-18 10:30:00)
 *   }
 * }
 */
export const UserSettingsSchema = {
  id: 'string (UID do utilizador)',
  uiPreferences: {
    sidebarCollapsed: 'boolean',
    fontSize: 'string (small | medium | large)',
    autoSave: 'boolean',
  },
  notificationSettings: {
    emailNotifications: 'boolean',
    pushNotifications: 'boolean',
    dailyDigest: 'boolean',
  },
  privacySettings: {
    shareProfilePublicly: 'boolean',
    allowAnalytics: 'boolean',
    dataRetention: 'number (dias)',
  },
  metadata: {
    updatedAt: 'Timestamp (última atualização)',
  },
}

// ============================================================================
// CONSTANTES E ENUMS
// ============================================================================

export const CONSULTATION_MODES = {
  SALES: 'SALES',
  TECHNICAL: 'TECHNICAL',
  MARKETING: 'MARKETING',
  GENERAL: 'GENERAL',
}

export const LANGUAGE_OPTIONS = {
  PT_PT: 'pt-PT',
  PT_BR: 'pt-BR',
  EN_US: 'en-US',
  EN_GB: 'en-GB',
  ES_ES: 'es-ES',
  FR_FR: 'fr-FR',
}

export const THEME_OPTIONS = {
  DARK: 'dark',
  LIGHT: 'light',
  AUTO: 'auto',
}

export const FEATURE_FLAGS = {
  ENABLE_GEMINI_INTEGRATION: 'enableGeminiIntegration',
  ENABLE_USER_FEEDBACK: 'enableUserFeedback',
  MAINTENANCE_MODE: 'maintenanceMode',
  ENABLE_EXPORT_PDF: 'enableExportPdf',
  ENABLE_SHARING: 'enableSharing',
}

// ============================================================================
// FUNÇÕES DE VALIDAÇÃO
// ============================================================================

/**
 * Validar estrutura de Content
 * @param {Object} data Dados a validar
 * @returns {Object} { isValid: boolean, errors: string[] }
 */
export function validateContentData(data) {
  const errors = []

  if (!data.id || typeof data.id !== 'string') {
    errors.push('ID é obrigatório e deve ser string')
  }
  if (!data.content || typeof data.content !== 'string') {
    errors.push('Content é obrigatório e deve ser string')
  }
  if (!data.mode || !Object.values(CONSULTATION_MODES).includes(data.mode)) {
    errors.push(`Mode deve ser um de: ${Object.values(CONSULTATION_MODES).join(', ')}`)
  }
  if (!data.authorId || typeof data.authorId !== 'string') {
    errors.push('AuthorId é obrigatório e deve ser string')
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}

/**
 * Validar estrutura de Profile
 * @param {Object} data Dados a validar
 * @returns {Object} { isValid: boolean, errors: string[] }
 */
export function validateProfileData(data) {
  const errors = []

  if (!data.id || typeof data.id !== 'string') {
    errors.push('ID é obrigatório e deve ser string')
  }
  if (!data.displayName || typeof data.displayName !== 'string') {
    errors.push('DisplayName é obrigatório e deve ser string')
  }
  if (data.preferences) {
    if (data.preferences.language && !Object.values(LANGUAGE_OPTIONS).includes(data.preferences.language)) {
      errors.push(`Language deve ser um de: ${Object.values(LANGUAGE_OPTIONS).join(', ')}`)
    }
    if (data.preferences.theme && !Object.values(THEME_OPTIONS).includes(data.preferences.theme)) {
      errors.push(`Theme deve ser um de: ${Object.values(THEME_OPTIONS).join(', ')}`)
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}

/**
 * Validar estrutura de Prompt
 * @param {Object} data Dados a validar
 * @returns {Object} { isValid: boolean, errors: string[] }
 */
export function validatePromptData(data) {
  const errors = []

  if (!data.id || typeof data.id !== 'string') {
    errors.push('ID é obrigatório e deve ser string')
  }
  if (!data.text || typeof data.text !== 'string' || data.text.trim().length === 0) {
    errors.push('Text é obrigatório e não pode ser vazio')
  }
  if (!data.mode || !Object.values(CONSULTATION_MODES).includes(data.mode)) {
    errors.push(`Mode deve ser um de: ${Object.values(CONSULTATION_MODES).join(', ')}`)
  }
  if (typeof data.tokensUsed !== 'number' || data.tokensUsed < 0) {
    errors.push('TokensUsed deve ser um número não-negativo')
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}

// ============================================================================
// EXEMPLO DE USO
// ============================================================================

/**
 * Exemplo de como usar o schema:
 * 
 * import { 
 *   ContentSchema, 
 *   validateContentData,
 *   CONSULTATION_MODES 
 * } from './types/schema'
 * 
 * const contentData = {
 *   id: 'content_123',
 *   title: 'Análise de Menu',
 *   content: '# Menu Analysis...',
 *   geminiResponse: { model: 'gemini-2.5-flash' },
 *   mode: CONSULTATION_MODES.SALES,
 *   authorId: 'user_abc123',
 *   metadata: { tags: [] }
 * }
 * 
 * const validation = validateContentData(contentData)
 * if (!validation.isValid) {
 *   console.error('Validation errors:', validation.errors)
 * }
 */

export default {
  ContentSchema,
  ProfileSchema,
  PromptSchema,
  GlobalSettingsSchema,
  UserSettingsSchema,
  CONSULTATION_MODES,
  LANGUAGE_OPTIONS,
  THEME_OPTIONS,
  FEATURE_FLAGS,
  validateContentData,
  validateProfileData,
  validatePromptData,
}
