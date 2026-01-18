// ============================================================================
// TESTES DE EXEMPLO - Data Layer
// ============================================================================
// Arquivo: src/__tests__/databaseService.test.js
// Framework: Jest + Firebase Emulators

/**
 * Para executar estes testes:
 * 
 * 1. Instalar Firebase Emulator:
 *    firebase emulators:start
 * 
 * 2. Executar testes:
 *    npm test
 * 
 * 3. Testes cobrem:
 *    - Autenticação anônima
 *    - CRUD de conteúdo público
 *    - Gerenciamento de perfil
 *    - Histórico de prompts
 *    - Integração com Gemini
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals'
import {
  savePublicContent,
  getPublicContent,
  getAllPublicContent,
  updatePublicContent,
  deletePublicContent,
  saveUserProfile,
  getUserProfile,
  addPromptToHistory,
  getPromptHistory,
} from '../services/databaseService'
import {
  authenticateAnonymously,
  getCurrentUserId,
  auth,
} from '../config/firebaseConfig'
import { validateContentData, validateProfileData } from '../types/schema'

// ============================================================================
// SETUP & TEARDOWN
// ============================================================================

let testUserId

beforeAll(async () => {
  // Conectar ao emulador antes dos testes
  if (process.env.VITE_USE_EMULATORS !== 'true') {
    throw new Error('Testes devem ser executados com VITE_USE_EMULATORS=true')
  }

  // Autenticar como utilizador de teste
  const user = await authenticateAnonymously()
  testUserId = user.uid
  console.log(`✓ Autenticado como: ${testUserId}`)
})

afterAll(async () => {
  // Logout
  await auth.signOut()
  console.log('✓ Logout realizado')
})

beforeEach(async () => {
  // Limpar dados antes de cada teste
  // (Opcional: implementar função deleteCollection)
})

// ============================================================================
// TESTES - VALIDAÇÃO DE SCHEMA
// ============================================================================

describe('Schema Validation', () => {
  it('deve validar estrutura válida de Content', () => {
    const validContent = {
      id: 'test_123',
      content: 'Teste de conteúdo',
      mode: 'SALES',
      authorId: 'user_123',
    }

    const result = validateContentData(validContent)
    expect(result.isValid).toBe(true)
    expect(result.errors).toHaveLength(0)
  })

  it('deve rejeitar Content sem ID', () => {
    const invalidContent = {
      content: 'Teste',
      mode: 'SALES',
      authorId: 'user_123',
    }

    const result = validateContentData(invalidContent)
    expect(result.isValid).toBe(false)
    expect(result.errors).toContain('ID é obrigatório e deve ser string')
  })

  it('deve rejeitar Content com mode inválido', () => {
    const invalidContent = {
      id: 'test_123',
      content: 'Teste',
      mode: 'INVALID',
      authorId: 'user_123',
    }

    const result = validateContentData(invalidContent)
    expect(result.isValid).toBe(false)
    expect(result.errors.some(e => e.includes('Mode'))).toBe(true)
  })

  it('deve validar estrutura válida de Profile', () => {
    const validProfile = {
      id: 'user_123',
      displayName: 'João Silva',
      preferences: {
        language: 'pt-PT',
        theme: 'dark',
      },
    }

    const result = validateProfileData(validProfile)
    expect(result.isValid).toBe(true)
  })
})

// ============================================================================
// TESTES - OPERAÇÕES PÚBLICAS (CONTENT)
// ============================================================================

describe('Public Content Operations', () => {
  const testContentId = `content_test_${Date.now()}`

  it('deve salvar conteúdo público', async () => {
    const contentData = {
      id: testContentId,
      title: 'Teste de Conteúdo',
      content: '# Teste\n\nConteúdo de teste para Firestore',
      geminiResponse: {
        model: 'gemini-test',
        promptTokenCount: 100,
        candidatesTokenCount: 200,
        totalTokens: 300,
      },
      mode: 'SALES',
      authorId: testUserId,
      metadata: {
        tags: ['test', 'sales'],
      },
    }

    const saved = await savePublicContent(contentData)

    expect(saved).toBeDefined()
    expect(saved.id).toBe(testContentId)
    expect(saved.title).toBe('Teste de Conteúdo')
  })

  it('deve ler conteúdo público por ID', async () => {
    const content = await getPublicContent(testContentId)

    expect(content).toBeDefined()
    expect(content.id).toBe(testContentId)
    expect(content.mode).toBe('SALES')
  })

  it('deve listar todos os conteúdos públicos', async () => {
    const contents = await getAllPublicContent()

    expect(Array.isArray(contents)).toBe(true)
    expect(contents.length).toBeGreaterThanOrEqual(0)
    expect(contents.some(c => c.id === testContentId)).toBe(true)
  })

  it('deve filtrar conteúdo por modo', async () => {
    const salesContent = await getAllPublicContent({ mode: 'SALES' })

    const allSalesAreCorrect = salesContent.every(c => c.mode === 'SALES')
    expect(allSalesAreCorrect).toBe(true)
  })

  it('deve atualizar conteúdo público', async () => {
    await updatePublicContent(testContentId, {
      title: 'Título Atualizado',
      metadata: { tags: ['test', 'updated'] },
    })

    const updated = await getPublicContent(testContentId)
    expect(updated.title).toBe('Título Atualizado')
    expect(updated.metadata.tags).toContain('updated')
  })

  it('deve deletar conteúdo público', async () => {
    // Criar um documento para deletar
    const tempId = `content_delete_test_${Date.now()}`
    await savePublicContent({
      id: tempId,
      title: 'Para Deletar',
      content: 'Teste',
      mode: 'SALES',
      authorId: testUserId,
    })

    // Verificar que existe
    let exists = await getPublicContent(tempId)
    expect(exists).toBeDefined()

    // Deletar
    await deletePublicContent(tempId)

    // Verificar que foi deletado
    exists = await getPublicContent(tempId)
    expect(exists).toBeNull()
  })
})

// ============================================================================
// TESTES - OPERAÇÕES PRIVADAS (PERFIL)
// ============================================================================

describe('User Profile Operations', () => {
  it('deve salvar perfil do utilizador', async () => {
    const profileData = {
      displayName: 'Utilizador Teste',
      email: 'teste@exemplo.com',
      preferences: {
        language: 'pt-PT',
        theme: 'dark',
        notifications: true,
      },
    }

    const profile = await saveUserProfile(profileData)

    expect(profile).toBeDefined()
    expect(profile.displayName).toBe('Utilizador Teste')
    expect(profile.id).toBe(testUserId)
  })

  it('deve obter perfil do utilizador', async () => {
    const profile = await getUserProfile()

    expect(profile).toBeDefined()
    expect(profile.id).toBe(testUserId)
    expect(profile.displayName).toBe('Utilizador Teste')
  })

  it('deve atualizar perfil com merge', async () => {
    await saveUserProfile({
      displayName: 'Nome Atualizado',
      preferences: { theme: 'light' },
    })

    const profile = await getUserProfile()
    expect(profile.displayName).toBe('Nome Atualizado')
  })
})

// ============================================================================
// TESTES - HISTÓRICO DE PROMPTS
// ============================================================================

describe('Prompt History Operations', () => {
  it('deve adicionar prompt ao histórico', async () => {
    const promptEntry = await addPromptToHistory(
      'Qual é a melhor estratégia de preços?',
      {
        mode: 'SALES',
        tokensUsed: 250,
        duration: 1500,
      }
    )

    expect(promptEntry).toBeDefined()
    expect(promptEntry.text).toContain('melhor estratégia')
    expect(promptEntry.mode).toBe('SALES')
  })

  it('deve listar histórico de prompts', async () => {
    const history = await getPromptHistory()

    expect(Array.isArray(history)).toBe(true)
    expect(history.length).toBeGreaterThan(0)
  })

  it('deve filtrar histórico por modo', async () => {
    await addPromptToHistory('Teste TECHNICAL', {
      mode: 'TECHNICAL',
    })

    const technicalPrompts = await getPromptHistory({ mode: 'TECHNICAL' })

    const allAreTechnical = technicalPrompts.every(p => p.mode === 'TECHNICAL')
    expect(allAreTechnical).toBe(true)
  })

  it('deve limitar número de resultados', async () => {
    const limited = await getPromptHistory({ limit: 5 })

    expect(limited.length).toBeLessThanOrEqual(5)
  })

  it('deve ordenar prompts por timestamp (descendente)', async () => {
    const history = await getPromptHistory()

    for (let i = 0; i < history.length - 1; i++) {
      const current = history[i].timestamp?.toMillis?.() || 0
      const next = history[i + 1].timestamp?.toMillis?.() || 0
      expect(current).toBeGreaterThanOrEqual(next)
    }
  })
})

// ============================================================================
// TESTES - AUTENTICAÇÃO
// ============================================================================

describe('Authentication', () => {
  it('deve obter ID do utilizador autenticado', () => {
    const userId = getCurrentUserId()

    expect(userId).toBeDefined()
    expect(typeof userId).toBe('string')
    expect(userId.length).toBeGreaterThan(0)
  })

  it('deve garantir autenticação antes de operação', async () => {
    // getCurrentUserId() deve retornar um ID válido
    const userId = getCurrentUserId()
    expect(userId).toBeTruthy()
  })
})

// ============================================================================
// TESTES DE INTEGRAÇÃO
// ============================================================================

describe('Integration Tests', () => {
  it('deve executar fluxo completo: gerar → salvar → ler', async () => {
    // 1. Salvar conteúdo
    const contentId = `integration_test_${Date.now()}`
    const contentData = {
      id: contentId,
      title: 'Teste de Integração',
      content: 'Conteúdo de teste',
      geminiResponse: {
        model: 'gemini-test',
        totalTokens: 100,
      },
      mode: 'MARKETING',
      authorId: testUserId,
    }

    await savePublicContent(contentData)

    // 2. Adicionar prompt ao histórico
    const promptEntry = await addPromptToHistory(
      'Prompt de teste para integração',
      {
        mode: 'MARKETING',
        response: { contentId },
      }
    )

    // 3. Atualizar perfil
    await saveUserProfile({
      displayName: 'Teste Integração',
      promptHistory: [contentId],
    })

    // 4. Verificar dados
    const content = await getPublicContent(contentId)
    const profile = await getUserProfile()
    const history = await getPromptHistory({ limit: 1 })

    expect(content.id).toBe(contentId)
    expect(profile.promptHistory).toContain(contentId)
    expect(history[0].text).toContain('Prompt de teste')
  })

  it('deve manter consistência de IDs em operações batch', async () => {
    const contentId = `batch_test_${Date.now()}`
    const userId = testUserId

    // Salvar conteúdo
    await savePublicContent({
      id: contentId,
      title: 'Batch Test',
      content: 'Teste',
      mode: 'SALES',
      authorId: userId,
    })

    // Adicionar ao histórico
    await addPromptToHistory('Teste batch', {
      response: { contentId },
    })

    // Verificar consistência
    const content = await getPublicContent(contentId)
    const history = await getPromptHistory({ limit: 1 })

    expect(history[0].response.contentId).toBe(content.id)
  })
})

// ============================================================================
// TESTES DE PERFORMANCE
// ============================================================================

describe('Performance Tests', () => {
  it('deve salvar conteúdo em menos de 2 segundos', async () => {
    const start = Date.now()

    await savePublicContent({
      id: `perf_test_${Date.now()}`,
      title: 'Performance Test',
      content: 'A'.repeat(1000),
      mode: 'SALES',
      authorId: testUserId,
    })

    const duration = Date.now() - start
    expect(duration).toBeLessThan(2000)
  })

  it('deve listar 100 conteúdos em menos de 5 segundos', async () => {
    const start = Date.now()

    await getAllPublicContent()

    const duration = Date.now() - start
    expect(duration).toBeLessThan(5000)
  })
})

// ============================================================================
// TESTES DE ERROS
// ============================================================================

describe('Error Handling', () => {
  it('deve retornar null ao ler conteúdo inexistente', async () => {
    const content = await getPublicContent('inexistente_12345')

    expect(content).toBeNull()
  })

  it('deve validar dados antes de salvar', async () => {
    const invalidData = {
      title: 'Sem conteúdo',
      mode: 'INVALID',
    }

    const validation = validateContentData(invalidData)
    expect(validation.isValid).toBe(false)
    expect(validation.errors.length).toBeGreaterThan(0)
  })
})
