// ============================================================================
// DATABASE SERVICE - CRUD Operations para Firestore
// ============================================================================
// Arquivo: src/services/databaseService.js
// Propósito: Camada de acesso a dados (Data Access Layer) com padrão Artifacts

import {
  doc,
  setDoc,
  getDoc,
  getDocs,
  query,
  collection,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  increment,
  writeBatch,
} from 'firebase/firestore'
import { db, APP_CONFIG, getCurrentUserId, authenticateAnonymously } from '../config/firebaseConfig'

// ============================================================================
// CONSTANTES E HELPERS
// ============================================================================

/**
 * Gerar timestamp ISO 8601
 * @returns {string} Data/hora atual em ISO format
 */
function getTimestamp() {
  return new Date().toISOString()
}

/**
 * Garantir autenticação antes de operação
 * @returns {Promise<string>} User ID
 */
async function ensureAuthentication() {
  let userId = getCurrentUserId()
  if (!userId) {
    const user = await authenticateAnonymously()
    userId = user.uid
  }
  return userId
}

/**
 * Construir caminho privado do documento
 * @param {string} collectionName Nome da coleção
 * @param {string} docId ID do documento
 * @param {string} userId ID do utilizador (opcional, usa currentUser se não fornecido)
 * @returns {string} Caminho do documento
 */
function getPrivatePath(collectionName, docId, userId = null) {
  const uid = userId || getCurrentUserId()
  return `artifacts/${APP_CONFIG.appId}/users/${uid}/${collectionName}`
}

/**
 * Construir caminho público do documento
 * @param {string} collectionName Nome da coleção
 * @param {string} docId ID do documento
 * @returns {string} Caminho do documento
 */
function getPublicPath(collectionName, docId) {
  return `artifacts/${APP_CONFIG.appId}/public/data/${collectionName}`
}

// ============================================================================
// OPERAÇÕES PÚBLICAS (Content - Resultados da Gemini API)
// ============================================================================

/**
 * Salvar conteúdo gerado pela Gemini API (Público)
 * @param {Object} contentData Dados do conteúdo
 * @param {string} contentData.id ID único do documento
 * @param {string} contentData.title Título
 * @param {string} contentData.content Conteúdo gerado
 * @param {Object} contentData.geminiResponse Resposta completa da Gemini API
 * @param {string} contentData.mode Modo de consultoria (SALES, TECHNICAL, MARKETING)
 * @param {string} contentData.authorId ID do autor
 * @param {Object} contentData.metadata Metadados adicionais
 * @returns {Promise<void>}
 */
export async function savePublicContent(contentData) {
  try {
    await ensureAuthentication()

    const docId = contentData.id || `content_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const collectionPath = getPublicPath('content', docId)
    const docRef = doc(db, collectionPath, docId)

    const documentData = {
      id: docId,
      title: contentData.title || 'Sem título',
      content: contentData.content,
      geminiResponse: contentData.geminiResponse || {},
      mode: contentData.mode || 'GENERAL',
      authorId: contentData.authorId || getCurrentUserId(),
      metadata: {
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        version: 1,
        tags: contentData.metadata?.tags || [],
        isPublished: true,
        ...contentData.metadata,
      },
    }

    await setDoc(docRef, documentData)
    console.log(`✓ Conteúdo público salvo: ${docId}`)
    return { id: docId, ...documentData }
  } catch (error) {
    console.error('✗ Erro ao salvar conteúdo público:', error)
    throw new Error(`Falha ao salvar conteúdo: ${error.message}`)
  }
}

/**
 * Ler conteúdo público
 * @param {string} docId ID do documento
 * @returns {Promise<Object|null>} Documento ou null
 */
export async function getPublicContent(docId) {
  try {
    const collectionPath = getPublicPath('content', docId)
    const docRef = doc(db, collectionPath, docId)
    const docSnap = await getDoc(docRef)

    if (docSnap.exists()) {
      return docSnap.data()
    }
    return null
  } catch (error) {
    console.error('✗ Erro ao ler conteúdo público:', error)
    throw new Error(`Falha ao ler conteúdo: ${error.message}`)
  }
}

/**
 * Listar todos os conteúdos públicos
 * @param {Object} filters Filtros a aplicar em memória
 * @param {string} filters.mode Filtrar por modo (SALES, TECHNICAL, MARKETING)
 * @param {string} filters.authorId Filtrar por ID do autor
 * @param {string} filters.tag Filtrar por tag específica
 * @returns {Promise<Object[]>} Array de documentos
 */
export async function getAllPublicContent(filters = {}) {
  try {
    const collectionPath = getPublicPath('content', '')
    const queryRef = query(collection(db, collectionPath))
    const querySnapshot = await getDocs(queryRef)

    let results = querySnapshot.docs.map(doc => doc.data())

    // Filtragem em memória (conforme diretrizes)
    if (filters.mode) {
      results = results.filter(doc => doc.mode === filters.mode)
    }
    if (filters.authorId) {
      results = results.filter(doc => doc.authorId === filters.authorId)
    }
    if (filters.tag && filters.tag.length > 0) {
      results = results.filter(doc => 
        doc.metadata?.tags?.includes(filters.tag)
      )
    }

    // Ordenar por data de criação (descendente) em memória
    results.sort((a, b) => {
      const timeA = a.metadata?.createdAt?.toMillis?.() || 0
      const timeB = b.metadata?.createdAt?.toMillis?.() || 0
      return timeB - timeA
    })

    return results
  } catch (error) {
    console.error('✗ Erro ao listar conteúdo público:', error)
    throw new Error(`Falha ao listar conteúdo: ${error.message}`)
  }
}

/**
 * Atualizar conteúdo público
 * @param {string} docId ID do documento
 * @param {Object} updates Campo a atualizar
 * @returns {Promise<void>}
 */
export async function updatePublicContent(docId, updates) {
  try {
    const collectionPath = getPublicPath('content', docId)
    const docRef = doc(db, collectionPath, docId)

    const updateData = {
      ...updates,
      metadata: {
        ...updates.metadata,
        updatedAt: serverTimestamp(),
      },
    }

    await updateDoc(docRef, updateData)
    console.log(`✓ Conteúdo público atualizado: ${docId}`)
  } catch (error) {
    console.error('✗ Erro ao atualizar conteúdo público:', error)
    throw new Error(`Falha ao atualizar conteúdo: ${error.message}`)
  }
}

/**
 * Deletar conteúdo público
 * @param {string} docId ID do documento
 * @returns {Promise<void>}
 */
export async function deletePublicContent(docId) {
  try {
    const collectionPath = getPublicPath('content', docId)
    const docRef = doc(db, collectionPath, docId)

    await deleteDoc(docRef)
    console.log(`✓ Conteúdo público deletado: ${docId}`)
  } catch (error) {
    console.error('✗ Erro ao deletar conteúdo público:', error)
    throw new Error(`Falha ao deletar conteúdo: ${error.message}`)
  }
}

// ============================================================================
// OPERAÇÕES PRIVADAS (Profiles - Dados do Utilizador)
// ============================================================================

/**
 * Salvar ou atualizar perfil do utilizador (Privado)
 * @param {Object} profileData Dados do perfil
 * @param {string} profileData.displayName Nome do utilizador
 * @param {string} profileData.email Email
 * @param {Object} profileData.preferences Preferências de IA
 * @param {Object} profileData.preferences.model Modelo preferido de IA
 * @param {Object} profileData.preferences.language Idioma preferido
 * @param {Array} profileData.promptHistory Histórico de prompts
 * @returns {Promise<Object>} Perfil salvo
 */
export async function saveUserProfile(profileData) {
  try {
    const userId = await ensureAuthentication()

    const collectionPath = getPrivatePath('profiles', userId, userId)
    const docRef = doc(db, collectionPath, userId)

    const profileDoc = {
      id: userId,
      displayName: profileData.displayName || 'Utilizador',
      email: profileData.email || '',
      preferences: {
        model: profileData.preferences?.model || 'gemini-2.5-flash-preview-09-2025',
        language: profileData.preferences?.language || 'pt-PT',
        theme: profileData.preferences?.theme || 'dark',
        notifications: profileData.preferences?.notifications !== false,
        ...profileData.preferences,
      },
      promptHistory: profileData.promptHistory || [],
      metadata: {
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        lastLogin: serverTimestamp(),
        totalPrompts: 0,
      },
    }

    await setDoc(docRef, profileDoc, { merge: true })
    console.log(`✓ Perfil do utilizador salvo: ${userId}`)
    return { id: userId, ...profileDoc }
  } catch (error) {
    console.error('✗ Erro ao salvar perfil:', error)
    throw new Error(`Falha ao salvar perfil: ${error.message}`)
  }
}

/**
 * Obter perfil do utilizador (Privado)
 * @param {string} userId ID do utilizador (opcional, usa current user se não fornecido)
 * @returns {Promise<Object|null>} Perfil ou null
 */
export async function getUserProfile(userId = null) {
  try {
    const uid = userId || (await ensureAuthentication())

    const collectionPath = getPrivatePath('profiles', uid, uid)
    const docRef = doc(db, collectionPath, uid)
    const docSnap = await getDoc(docRef)

    if (docSnap.exists()) {
      return docSnap.data()
    }
    return null
  } catch (error) {
    console.error('✗ Erro ao obter perfil:', error)
    throw new Error(`Falha ao obter perfil: ${error.message}`)
  }
}

/**
 * Adicionar prompt ao histórico do utilizador
 * @param {string} prompt Texto do prompt
 * @param {Object} metadata Metadados do prompt
 * @returns {Promise<void>}
 */
export async function addPromptToHistory(prompt, metadata = {}) {
  try {
    const userId = await ensureAuthentication()

    const collectionPath = getPrivatePath('prompts', userId, userId)
    const docId = `prompt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const docRef = doc(db, collectionPath, docId)

    const promptDoc = {
      id: docId,
      text: prompt,
      mode: metadata.mode || 'GENERAL',
      timestamp: serverTimestamp(),
      model: metadata.model || APP_CONFIG.geminiModel,
      tokensUsed: metadata.tokensUsed || 0,
      duration: metadata.duration || 0,
      response: metadata.response || null,
      ...metadata,
    }

    await setDoc(docRef, promptDoc)

    // Incrementar contador no perfil
    const profilePath = getPrivatePath('profiles', userId, userId)
    const profileRef = doc(db, profilePath, userId)
    await updateDoc(profileRef, {
      'metadata.totalPrompts': increment(1),
      'metadata.updatedAt': serverTimestamp(),
    })

    console.log(`✓ Prompt adicionado ao histórico: ${docId}`)
    return { id: docId, ...promptDoc }
  } catch (error) {
    console.error('✗ Erro ao adicionar prompt:', error)
    throw new Error(`Falha ao adicionar prompt: ${error.message}`)
  }
}

/**
 * Obter histórico de prompts do utilizador
 * @param {Object} filters Filtros a aplicar em memória
 * @param {string} filters.mode Filtrar por modo
 * @param {number} filters.limit Limite de resultados
 * @returns {Promise<Object[]>} Array de prompts
 */
export async function getPromptHistory(filters = {}) {
  try {
    const userId = await ensureAuthentication()

    const collectionPath = getPrivatePath('prompts', userId, userId)
    const queryRef = query(collection(db, collectionPath))
    const querySnapshot = await getDocs(queryRef)

    let results = querySnapshot.docs.map(doc => doc.data())

    // Filtragem em memória
    if (filters.mode) {
      results = results.filter(doc => doc.mode === filters.mode)
    }

    // Ordenar por timestamp (descendente)
    results.sort((a, b) => {
      const timeA = a.timestamp?.toMillis?.() || 0
      const timeB = b.timestamp?.toMillis?.() || 0
      return timeB - timeA
    })

    // Aplicar limite
    if (filters.limit) {
      results = results.slice(0, filters.limit)
    }

    return results
  } catch (error) {
    console.error('✗ Erro ao obter histórico de prompts:', error)
    throw new Error(`Falha ao obter histórico: ${error.message}`)
  }
}

// ============================================================================
// OPERAÇÕES DE SETTINGS (Configurações Globais)
// ============================================================================

/**
 * Salvar configurações globais (Público - compartilhado para toda a app)
 * @param {Object} settingsData Dados das configurações
 * @returns {Promise<void>}
 */
export async function saveGlobalSettings(settingsData) {
  try {
    await ensureAuthentication()

    const collectionPath = getPublicPath('settings', 'global')
    const docRef = doc(db, collectionPath, 'global')

    const settingsDoc = {
      id: 'global',
      appVersion: settingsData.appVersion || '1.0.0',
      featureFlags: settingsData.featureFlags || {},
      geminiConfig: {
        model: settingsData.geminiConfig?.model || APP_CONFIG.geminiModel,
        temperature: settingsData.geminiConfig?.temperature || 0.7,
        maxTokens: settingsData.geminiConfig?.maxTokens || 2048,
        topP: settingsData.geminiConfig?.topP || 0.95,
      },
      rateLimit: settingsData.rateLimit || APP_CONFIG.rateLimit,
      metadata: {
        updatedAt: serverTimestamp(),
        updatedBy: getCurrentUserId() || 'system',
      },
    }

    await setDoc(docRef, settingsDoc)
    console.log('✓ Configurações globais salvas')
  } catch (error) {
    console.error('✗ Erro ao salvar configurações:', error)
    throw new Error(`Falha ao salvar configurações: ${error.message}`)
  }
}

/**
 * Obter configurações globais (Público)
 * @returns {Promise<Object|null>} Configurações ou null
 */
export async function getGlobalSettings() {
  try {
    const collectionPath = getPublicPath('settings', 'global')
    const docRef = doc(db, collectionPath, 'global')
    const docSnap = await getDoc(docRef)

    if (docSnap.exists()) {
      return docSnap.data()
    }
    return null
  } catch (error) {
    console.error('✗ Erro ao obter configurações:', error)
    throw new Error(`Falha ao obter configurações: ${error.message}`)
  }
}

/**
 * Salvar configurações privadas do utilizador
 * @param {Object} settingsData Dados das configurações
 * @returns {Promise<void>}
 */
export async function saveUserSettings(settingsData) {
  try {
    const userId = await ensureAuthentication()

    const collectionPath = getPrivatePath('settings', userId, userId)
    const docRef = doc(db, collectionPath, userId)

    const userSettingsDoc = {
      id: userId,
      uiPreferences: settingsData.uiPreferences || {},
      notificationSettings: settingsData.notificationSettings || {},
      privacySettings: settingsData.privacySettings || {},
      metadata: {
        updatedAt: serverTimestamp(),
      },
    }

    await setDoc(docRef, userSettingsDoc, { merge: true })
    console.log(`✓ Configurações do utilizador salvas: ${userId}`)
  } catch (error) {
    console.error('✗ Erro ao salvar configurações do utilizador:', error)
    throw new Error(`Falha ao salvar configurações: ${error.message}`)
  }
}

/**
 * Obter configurações privadas do utilizador
 * @returns {Promise<Object|null>} Configurações ou null
 */
export async function getUserSettings() {
  try {
    const userId = await ensureAuthentication()

    const collectionPath = getPrivatePath('settings', userId, userId)
    const docRef = doc(db, collectionPath, userId)
    const docSnap = await getDoc(docRef)

    if (docSnap.exists()) {
      return docSnap.data()
    }
    return null
  } catch (error) {
    console.error('✗ Erro ao obter configurações do utilizador:', error)
    throw new Error(`Falha ao obter configurações: ${error.message}`)
  }
}

// ============================================================================
// OPERAÇÕES EM BATCH (Transações Múltiplas)
// ============================================================================

/**
 * Salvar resposta da Gemini e atualizar perfil em uma única transação
 * @param {Object} geminiResponse Resposta da Gemini API
 * @param {string} mode Modo de consultoria
 * @param {string} prompt Prompt original
 * @returns {Promise<{contentId, promptId}>} IDs dos documentos criados
 */
export async function saveGeminiResponseWithHistory(
  geminiResponse,
  mode = 'GENERAL',
  prompt = ''
) {
  const batch = writeBatch(db)

  try {
    const userId = await ensureAuthentication()

    // 1. Salvar conteúdo público
    const contentId = `content_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const contentPath = getPublicPath('content', contentId)
    const contentRef = doc(db, contentPath, contentId)

    const contentData = {
      id: contentId,
      title: geminiResponse.title || 'Resultado de Consultoria',
      content: geminiResponse.text || geminiResponse.content || '',
      geminiResponse: {
        model: geminiResponse.model || APP_CONFIG.geminiModel,
        promptTokenCount: geminiResponse.promptTokenCount || 0,
        candidatesTokenCount: geminiResponse.candidatesTokenCount || 0,
        totalTokens: geminiResponse.totalTokens || 0,
      },
      mode,
      authorId: userId,
      metadata: {
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        version: 1,
        tags: [],
        isPublished: true,
      },
    }

    batch.set(contentRef, contentData)

    // 2. Adicionar ao histórico de prompts privado
    const promptId = `prompt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const promptPath = getPrivatePath('prompts', promptId, userId)
    const promptRef = doc(db, promptPath, promptId)

    const promptData = {
      id: promptId,
      text: prompt,
      mode,
      timestamp: serverTimestamp(),
      model: APP_CONFIG.geminiModel,
      tokensUsed: geminiResponse.totalTokens || 0,
      response: {
        contentId,
        text: geminiResponse.text || '',
      },
    }

    batch.set(promptRef, promptData)

    // 3. Atualizar perfil com contadores
    const profilePath = getPrivatePath('profiles', userId, userId)
    const profileRef = doc(db, profilePath, userId)

    batch.update(profileRef, {
      'metadata.totalPrompts': increment(1),
      'metadata.updatedAt': serverTimestamp(),
    })

    // Executar batch
    await batch.commit()

    console.log(`✓ Resposta Gemini salva com sucesso (Content: ${contentId}, Prompt: ${promptId})`)
    return { contentId, promptId }
  } catch (error) {
    console.error('✗ Erro ao salvar resposta Gemini:', error)
    throw new Error(`Falha ao salvar resposta: ${error.message}`)
  }
}

// ============================================================================
// FUNÇÕES UTILITÁRIAS
// ============================================================================

/**
 * Verificar se um documento existe
 * @param {string} collectionPath Caminho da coleção
 * @param {string} docId ID do documento
 * @returns {Promise<boolean>}
 */
export async function documentExists(collectionPath, docId) {
  try {
    const docRef = doc(db, collectionPath, docId)
    const docSnap = await getDoc(docRef)
    return docSnap.exists()
  } catch (error) {
    console.error('✗ Erro ao verificar documento:', error)
    return false
  }
}

/**
 * Deletar coleção inteira (use com cuidado!)
 * @param {string} collectionPath Caminho da coleção
 * @returns {Promise<void>}
 */
export async function deleteCollection(collectionPath) {
  try {
    const queryRef = query(collection(db, collectionPath))
    const querySnapshot = await getDocs(queryRef)
    const batch = writeBatch(db)

    querySnapshot.docs.forEach(doc => {
      batch.delete(doc.ref)
    })

    await batch.commit()
    console.log(`✓ Coleção deletada: ${collectionPath}`)
  } catch (error) {
    console.error('✗ Erro ao deletar coleção:', error)
    throw new Error(`Falha ao deletar coleção: ${error.message}`)
  }
}

export default {
  // Públicas
  savePublicContent,
  getPublicContent,
  getAllPublicContent,
  updatePublicContent,
  deletePublicContent,

  // Privadas
  saveUserProfile,
  getUserProfile,
  addPromptToHistory,
  getPromptHistory,

  // Settings
  saveGlobalSettings,
  getGlobalSettings,
  saveUserSettings,
  getUserSettings,

  // Batch
  saveGeminiResponseWithHistory,

  // Utilitárias
  documentExists,
  deleteCollection,
}
