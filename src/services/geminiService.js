// ============================================================================
// GEMINI SERVICE - Integração Gemini API + Firestore
// ============================================================================
// Arquivo: src/services/geminiService.js
// Propósito: Processar respostas da Gemini API e salvar automaticamente em Firestore

import { GoogleGenerativeAI } from '@google/generative-ai'
import {
  savePublicContent,
  saveGeminiResponseWithHistory,
  addPromptToHistory,
  getUserProfile,
  saveUserProfile,
} from './databaseService'
import { getCurrentUserId, APP_CONFIG } from '../config/firebaseConfig'
import { validateContentData } from '../types/schema'

// ============================================================================
// RATE LIMITING
// ============================================================================

class RateLimiter {
  constructor(maxRequests = 10, windowMs = 60000) {
    this.maxRequests = maxRequests
    this.windowMs = windowMs
    this.requests = new Map()
  }

  async checkLimit(userId) {
    const now = Date.now()
    const userRequests = this.requests.get(userId) || []

    // Remover requisições fora da janela de tempo
    const validRequests = userRequests.filter(time => now - time < this.windowMs)

    if (validRequests.length >= this.maxRequests) {
      const oldestRequest = validRequests[0]
      const waitTime = Math.ceil((this.windowMs - (now - oldestRequest)) / 1000)
      throw new Error(
        `Rate limit excedido. Tente novamente em ${waitTime} segundos.`
      )
    }

    validRequests.push(now)
    this.requests.set(userId, validRequests)

    return {
      remaining: this.maxRequests - validRequests.length,
      resetTime: validRequests[0] + this.windowMs,
    }
  }
}

const rateLimiter = new RateLimiter(
  APP_CONFIG.rateLimit.maxRequests,
  APP_CONFIG.rateLimit.windowMs
)

// ============================================================================
// INICIALIZAÇÃO DA GEMINI API
// ============================================================================

let genAI = null

/**
 * Inicializar cliente da Gemini API
 * @returns {GoogleGenerativeAI}
 */
function initializeGemini() {
  if (!genAI) {
    const apiKey = APP_CONFIG.geminiApiKey
    if (!apiKey) {
      throw new Error(
        'Chave de API Gemini não configurada. Configure VITE_GEMINI_API_KEY no .env.local'
      )
    }
    genAI = new GoogleGenerativeAI(apiKey)
  }
  return genAI
}

// ============================================================================
// GERAÇÃO DE CONTEÚDO COM GEMINI
// ============================================================================

/**
 * Enviar prompt à Gemini API com system instruction específica
 * @param {string} userPrompt Prompt do utilizador
 * @param {string} mode Modo de consultoria (SALES, TECHNICAL, MARKETING)
 * @param {Object} systemInstruction Instrução de sistema personalizada
 * @param {Object} options Opções adicionais (temperature, maxTokens, etc)
 * @returns {Promise<Object>} Resposta da API com texto e metadados
 */
export async function generateWithGemini(
  userPrompt,
  mode = 'GENERAL',
  systemInstruction = '',
  options = {}
) {
  try {
    const userId = getCurrentUserId()
    if (!userId) {
      throw new Error('Utilizador não autenticado')
    }

    // Verificar rate limit
    const limitStatus = await rateLimiter.checkLimit(userId)
    console.log(`✓ Rate limit: ${limitStatus.remaining} requisições restantes`)

    // Inicializar Gemini
    const ai = initializeGemini()

    // Configurar modelo com opções customizadas
    const generationConfig = {
      temperature: options.temperature ?? 0.7,
      topP: options.topP ?? 0.95,
      topK: options.topK ?? 40,
      maxOutputTokens: options.maxOutputTokens ?? 2048,
      ...options.generationConfig,
    }

    const model = ai.getGenerativeModel({
      model: APP_CONFIG.geminiModel,
      systemInstruction: systemInstruction || 'Você é um assistente prestativo e profissional.',
    })

    // Enviar prompt
    console.log(`📤 Enviando prompt no modo ${mode}...`)
    const startTime = Date.now()

    const response = await model.generateContent({
      contents: [
        {
          role: 'user',
          parts: [{ text: userPrompt }],
        },
      ],
      generationConfig,
      safetySettings: [
        {
          category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
          threshold: 'BLOCK_MEDIUM_AND_ABOVE',
        },
        {
          category: 'HARM_CATEGORY_HARASSMENT',
          threshold: 'BLOCK_MEDIUM_AND_ABOVE',
        },
      ],
    })

    const duration = Date.now() - startTime

    // Extrair resposta
    const responseText = response.response.text()
    const usageMetadata = response.response.usageMetadata

    const result = {
      text: responseText,
      model: APP_CONFIG.geminiModel,
      mode,
      promptTokenCount: usageMetadata?.promptTokenCount || 0,
      candidatesTokenCount: usageMetadata?.completionTokenCount || 0,
      totalTokens: usageMetadata?.totalTokenCount || 0,
      duration,
      timestamp: new Date().toISOString(),
      success: true,
    }

    console.log(`✓ Resposta recebida em ${duration}ms (${result.totalTokens} tokens)`)
    return result
  } catch (error) {
    console.error('✗ Erro na Gemini API:', error)
    throw new Error(`Falha na geração de conteúdo: ${error.message}`)
  }
}

// ============================================================================
// PROCESSAR RESPOSTA GEMINI E SALVAR EM FIRESTORE
// ============================================================================

/**
 * Gerar conteúdo com Gemini e salvar automaticamente em Firestore
 * @param {string} userPrompt Prompt do utilizador
 * @param {string} mode Modo de consultoria
 * @param {string} systemInstruction Instrução de sistema
 * @param {Object} options Opções de geração + Firestore
 * @returns {Promise<Object>} { contentId, promptId, content, response }
 */
export async function generateAndSaveContent(
  userPrompt,
  mode = 'GENERAL',
  systemInstruction = '',
  options = {}
) {
  try {
    // 1. Gerar conteúdo com Gemini
    const geminiResponse = await generateWithGemini(
      userPrompt,
      mode,
      systemInstruction,
      options.generationConfig || {}
    )

    // 2. Extrair título do conteúdo (primeira linha ou primeiras palavras)
    const lines = geminiResponse.text.split('\n')
    const title = options.title ||
      lines
        .find(line => line.trim() && !line.startsWith('#'))
        ?.substring(0, 80) ||
      `Resultado - ${mode}`

    // 3. Processar metadados personalizados
    const customMetadata = {
      tags: options.tags || [mode.toLowerCase()],
      isPublished: options.isPublished !== false,
      category: options.category || mode,
      source: 'gemini-api',
      ...options.metadata,
    }

    // 4. Preparar dados do content
    const contentData = {
      id: options.contentId || `content_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title,
      content: geminiResponse.text,
      geminiResponse: {
        model: geminiResponse.model,
        promptTokenCount: geminiResponse.promptTokenCount,
        candidatesTokenCount: geminiResponse.candidatesTokenCount,
        totalTokens: geminiResponse.totalTokens,
      },
      mode,
      authorId: getCurrentUserId(),
      metadata: customMetadata,
    }

    // 5. Validar dados
    const validation = validateContentData(contentData)
    if (!validation.isValid) {
      throw new Error(`Dados inválidos: ${validation.errors.join(', ')}`)
    }

    // 6. Salvar em Firestore (public content + private prompt history)
    console.log('💾 Salvando em Firestore...')
    const result = await saveGeminiResponseWithHistory(
      {
        ...geminiResponse,
        title,
        text: geminiResponse.text,
      },
      mode,
      userPrompt
    )

    console.log(`✓ Conteúdo salvo: ${result.contentId}`)
    console.log(`✓ Prompt salvo: ${result.promptId}`)

    // 7. Atualizar estatísticas do utilizador
    if (options.updateProfile !== false) {
      try {
        const profile = await getUserProfile()
        if (profile) {
          await saveUserProfile({
            ...profile,
            promptHistory: [
              ...(profile.promptHistory || []),
              result.contentId,
            ].slice(-50), // Manter apenas 50 últimos
          })
        }
      } catch (err) {
        console.warn('⚠️ Erro ao atualizar perfil:', err.message)
      }
    }

    return {
      contentId: result.contentId,
      promptId: result.promptId,
      content: contentData,
      response: geminiResponse,
      saved: true,
    }
  } catch (error) {
    console.error('✗ Erro ao gerar e salvar conteúdo:', error)
    throw new Error(`Falha no processamento: ${error.message}`)
  }
}

// ============================================================================
// CHAT COM HISTÓRICO
// ============================================================================

/**
 * Executar chat com Gemini (mantém histórico de conversa)
 * @param {Array<Object>} messageHistory Histórico de mensagens
 * @param {string} userMessage Mensagem atual do utilizador
 * @param {string} systemInstruction Instrução de sistema
 * @param {Object} options Opções de geração
 * @returns {Promise<Object>} Mensagem da IA com metadados
 */
export async function chatWithGemini(
  messageHistory = [],
  userMessage,
  systemInstruction = '',
  options = {}
) {
  try {
    const userId = getCurrentUserId()
    if (!userId) {
      throw new Error('Utilizador não autenticado')
    }

    // Verificar rate limit
    const limitStatus = await rateLimiter.checkLimit(userId)

    // Inicializar modelo
    const ai = initializeGemini()
    const model = ai.getGenerativeModel({
      model: APP_CONFIG.geminiModel,
      systemInstruction,
    })

    // Converter histórico para formato da API
    const contents = [
      ...messageHistory.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }],
      })),
      {
        role: 'user',
        parts: [{ text: userMessage }],
      },
    ]

    // Gerar resposta
    const startTime = Date.now()
    const response = await model.generateContent({
      contents,
      generationConfig: {
        temperature: options.temperature ?? 0.7,
        topP: options.topP ?? 0.95,
        maxOutputTokens: options.maxOutputTokens ?? 2048,
      },
    })

    const duration = Date.now() - startTime
    const responseText = response.response.text()
    const usageMetadata = response.response.usageMetadata

    return {
      role: 'assistant',
      content: responseText,
      model: APP_CONFIG.geminiModel,
      tokensUsed: usageMetadata?.totalTokenCount || 0,
      duration,
      timestamp: new Date().toISOString(),
      rateLimitRemaining: limitStatus.remaining,
      success: true,
    }
  } catch (error) {
    console.error('✗ Erro no chat:', error)
    throw new Error(`Falha na comunicação: ${error.message}`)
  }
}

// ============================================================================
// BATCH PROCESSING
// ============================================================================

/**
 * Processar múltiplos prompts em batch (com limite de rate)
 * @param {Array<Object>} prompts Array de objetos { prompt, mode, systemInstruction }
 * @param {Object} options Opções gerais
 * @returns {Promise<Array<Object>>} Resultados de cada prompt
 */
export async function batchProcessPrompts(prompts, options = {}) {
  const results = []
  const delayBetweenRequests = options.delayBetweenRequests || 1000

  for (let i = 0; i < prompts.length; i++) {
    try {
      const { prompt, mode, systemInstruction } = prompts[i]

      console.log(`\n📋 Processando batch ${i + 1}/${prompts.length}...`)

      const result = await generateAndSaveContent(
        prompt,
        mode,
        systemInstruction,
        options
      )

      results.push({
        index: i,
        success: true,
        data: result,
      })

      // Esperar entre requisições para não exceder rate limit
      if (i < prompts.length - 1) {
        await new Promise(resolve => setTimeout(resolve, delayBetweenRequests))
      }
    } catch (error) {
      results.push({
        index: i,
        success: false,
        error: error.message,
      })
    }
  }

  console.log(`\n✓ Batch processado: ${results.filter(r => r.success).length}/${prompts.length} sucesso`)
  return results
}

// ============================================================================
// ANÁLISE E FEEDBACK
// ============================================================================

/**
 * Avaliar qualidade de resposta (para otimização futura)
 * @param {string} contentId ID do conteúdo
 * @param {number} rating Rating de 1-5
 * @param {string} feedback Texto de feedback opcional
 * @returns {Promise<void>}
 */
export async function submitContentFeedback(contentId, rating, feedback = '') {
  try {
    if (rating < 1 || rating > 5) {
      throw new Error('Rating deve estar entre 1 e 5')
    }

    const feedbackId = `feedback_${contentId}_${Date.now()}`

    // Aqui você poderia salvar em uma coleção "feedback" no Firestore
    const feedbackData = {
      id: feedbackId,
      contentId,
      userId: getCurrentUserId(),
      rating,
      feedback,
      timestamp: new Date().toISOString(),
    }

    console.log(`✓ Feedback registrado para ${contentId}:`, { rating, feedback: feedback.substring(0, 50) })
    return feedbackData
  } catch (error) {
    console.error('✗ Erro ao submeter feedback:', error)
    throw new Error(`Falha ao registrar feedback: ${error.message}`)
  }
}

// ============================================================================
// EXPORTAÇÃO
// ============================================================================

export default {
  // Geração de conteúdo
  generateWithGemini,
  generateAndSaveContent,

  // Chat
  chatWithGemini,

  // Batch
  batchProcessPrompts,

  // Feedback
  submitContentFeedback,

  // Utilidades
  initializeGemini,
  getRateLimiterStatus: (userId) => rateLimiter.checkLimit(userId),
}
