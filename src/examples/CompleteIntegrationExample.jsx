// ============================================================================
// EXEMPLO COMPLETO: Integração da Data Layer em um Componente React
// ============================================================================
// Arquivo: src/examples/CompleteIntegrationExample.jsx
// Propósito: Mostrar como usar toda a data layer em um componente real

import React, { useState, useEffect } from 'react'
import { useGeminiConsultation } from '../hooks/useGeminiConsultation'
import { getAllPublicContent, saveUserProfile, getUserProfile } from '../services/databaseService'
import { MODES } from '../types/schema'

/**
 * Componente de exemplo que demonstra:
 * 1. Geração de conteúdo com Gemini
 * 2. Salvamento automático em Firestore
 * 3. Listagem de conteúdo público
 * 4. Gerenciamento de perfil
 * 5. Tratamento de erros e loading states
 */
export default function CompleteIntegrationExample() {
  // ========================================================================
  // HOOKS
  // ========================================================================

  const { generateConsultation, loading, error, result, progress } =
    useGeminiConsultation()

  // ========================================================================
  // ESTADO LOCAL
  // ========================================================================

  const [formState, setFormState] = useState({
    prompt: '',
    mode: 'SALES',
  })

  const [contentList, setContentList] = useState([])
  const [userProfile, setUserProfile] = useState(null)
  const [listLoading, setListLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('generate') // generate | list | profile

  // ========================================================================
  // EFFECTS
  // ========================================================================

  // Carregar perfil do utilizador ao montar
  useEffect(() => {
    loadUserProfile()
  }, [])

  // Recarregar lista quando result muda
  useEffect(() => {
    if (result) {
      loadContentList()
    }
  }, [result])

  // ========================================================================
  // FUNÇÕES DE NEGÓCIO
  // ========================================================================

  /**
   * Carregar perfil do utilizador
   */
  async function loadUserProfile() {
    try {
      const profile = await getUserProfile()
      setUserProfile(profile)

      // Se não existe perfil, criar um novo
      if (!profile) {
        const newProfile = await saveUserProfile({
          displayName: 'Novo Utilizador',
          email: '',
          preferences: {
            language: 'pt-PT',
            theme: 'dark',
          },
        })
        setUserProfile(newProfile)
      }
    } catch (err) {
      console.error('Erro ao carregar perfil:', err)
    }
  }

  /**
   * Carregar lista de conteúdo público
   */
  async function loadContentList() {
    setListLoading(true)
    try {
      const content = await getAllPublicContent({
        mode: formState.mode,
      })
      setContentList(content)
    } catch (err) {
      console.error('Erro ao carregar conteúdo:', err)
    } finally {
      setListLoading(false)
    }
  }

  /**
   * Enviar prompt à Gemini e salvar em Firestore
   */
  async function handleGenerateConsultation(e) {
    e.preventDefault()

    if (!formState.prompt.trim()) {
      alert('Digite uma pergunta')
      return
    }

    const systemInstruction = MODES[formState.mode]?.systemInstruction || ''

    await generateConsultation(
      formState.prompt,
      formState.mode,
      systemInstruction
    )

    // Limpar input
    setFormState(prev => ({ ...prev, prompt: '' }))
  }

  /**
   * Atualizar perfil
   */
  async function handleUpdateProfile() {
    try {
      const newProfile = {
        ...userProfile,
        displayName: 'Utilizador Atualizado',
        preferences: {
          ...userProfile.preferences,
          theme: userProfile.preferences?.theme === 'dark' ? 'light' : 'dark',
        },
      }

      await saveUserProfile(newProfile)
      setUserProfile(newProfile)
      alert('Perfil atualizado com sucesso!')
    } catch (err) {
      alert('Erro ao atualizar perfil: ' + err.message)
    }
  }

  // ========================================================================
  // RENDER
  // ========================================================================

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6">
      <div className="max-w-4xl mx-auto">
        {/* HEADER */}
        <header className="mb-8 border-b border-zinc-800 pb-6">
          <h1 className="text-4xl font-bold mb-2">Matheus PRO - Consultoria Inteligente</h1>
          <p className="text-zinc-400">
            Exemplo completo de integração com Gemini API + Firestore
          </p>
        </header>

        {/* TABS */}
        <div className="flex gap-4 mb-8 border-b border-zinc-800">
          <button
            onClick={() => setActiveTab('generate')}
            className={`px-4 py-2 transition-colors ${
              activeTab === 'generate'
                ? 'border-b-2 border-zinc-400 text-zinc-100'
                : 'text-zinc-500 hover:text-zinc-400'
            }`}
          >
            Gerar Consultoria
          </button>
          <button
            onClick={() => setActiveTab('list')}
            className={`px-4 py-2 transition-colors ${
              activeTab === 'list'
                ? 'border-b-2 border-zinc-400 text-zinc-100'
                : 'text-zinc-500 hover:text-zinc-400'
            }`}
          >
            Biblioteca de Conteúdo
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-4 py-2 transition-colors ${
              activeTab === 'profile'
                ? 'border-b-2 border-zinc-400 text-zinc-100'
                : 'text-zinc-500 hover:text-zinc-400'
            }`}
          >
            Meu Perfil
          </button>
        </div>

        {/* CONTEÚDO */}

        {/* TAB 1: GERAR CONSULTORIA */}
        {activeTab === 'generate' && (
          <section className="space-y-6">
            <div className="bg-zinc-900 p-8 rounded-xl border border-zinc-800">
              <h2 className="text-2xl font-bold mb-6">Solicitar Consultoria</h2>

              <form onSubmit={handleGenerateConsultation} className="space-y-6">
                {/* Modo */}
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-3">
                    Tipo de Consultoria
                  </label>
                  <div className="grid grid-cols-3 gap-4">
                    {Object.entries(MODES).map(([key, mode]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setFormState(prev => ({ ...prev, mode: key }))}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          formState.mode === key
                            ? 'border-zinc-400 bg-zinc-800'
                            : 'border-zinc-700 bg-zinc-900 hover:border-zinc-600'
                        }`}
                      >
                        <div className="font-medium">{mode.name}</div>
                        <div className="text-xs text-zinc-500 mt-1">{mode.description}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Prompt */}
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-3">
                    Sua Pergunta
                  </label>
                  <textarea
                    value={formState.prompt}
                    onChange={e => setFormState(prev => ({ ...prev, prompt: e.target.value }))}
                    disabled={loading}
                    placeholder="Digite sua pergunta de consultoria gastronômica..."
                    rows={5}
                    className="w-full px-4 py-3 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-100 placeholder-zinc-600 focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600 disabled:opacity-50"
                  />
                </div>

                {/* Progress Bar */}
                {loading && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Processando...</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="w-full bg-zinc-800 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-zinc-600 to-zinc-500 h-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Error Message */}
                {error && (
                  <div className="p-4 rounded-lg border border-red-500/30 bg-red-500/10">
                    <p className="text-red-300">
                      <strong>Erro:</strong> {error}
                    </p>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full px-6 py-3 rounded-lg bg-zinc-800 text-zinc-100 font-medium hover:bg-zinc-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Gerando Consultoria...' : 'Gerar Consultoria'}
                </button>
              </form>
            </div>

            {/* RESULTADO */}
            {result && (
              <div className="bg-green-500/10 p-8 rounded-xl border border-green-500/30 space-y-4">
                <h3 className="text-xl font-bold text-green-300">✓ Consultoria Salva com Sucesso!</h3>

                <div className="bg-zinc-900 p-6 rounded-lg space-y-3">
                  <div>
                    <h4 className="font-semibold text-zinc-300 mb-2">Título</h4>
                    <p className="text-zinc-100">{result.title}</p>
                  </div>

                  <div>
                    <h4 className="font-semibold text-zinc-300 mb-2">Conteúdo</h4>
                    <div className="prose prose-invert max-w-none text-sm leading-relaxed bg-zinc-950 p-4 rounded border border-zinc-800 max-h-96 overflow-y-auto">
                      {result.content}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-zinc-500">Modo</p>
                      <p className="font-medium">{result.mode}</p>
                    </div>
                    <div>
                      <p className="text-zinc-500">Tokens</p>
                      <p className="font-medium">{result.tokensUsed}</p>
                    </div>
                    <div>
                      <p className="text-zinc-500">Duração</p>
                      <p className="font-medium">{result.duration}ms</p>
                    </div>
                  </div>

                  <div className="p-3 bg-zinc-950 rounded border border-zinc-700">
                    <p className="text-xs text-zinc-500">
                      ID: <span className="font-mono text-zinc-400">{result.contentId}</span>
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => navigator.clipboard.writeText(result.content)}
                  className="w-full px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 transition-colors"
                >
                  Copiar Conteúdo
                </button>
              </div>
            )}
          </section>
        )}

        {/* TAB 2: BIBLIOTECA DE CONTEÚDO */}
        {activeTab === 'list' && (
          <section className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Biblioteca de Conteúdo</h2>
              <button
                onClick={loadContentList}
                disabled={listLoading}
                className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 transition-colors disabled:opacity-50"
              >
                {listLoading ? 'Carregando...' : 'Recarregar'}
              </button>
            </div>

            {listLoading ? (
              <div className="text-center py-12">
                <p className="text-zinc-400">Carregando conteúdo...</p>
              </div>
            ) : contentList.length === 0 ? (
              <div className="text-center py-12 bg-zinc-900 rounded-lg border border-zinc-800">
                <p className="text-zinc-400">Nenhum conteúdo encontrado</p>
                <p className="text-zinc-600 text-sm mt-2">
                  Gere sua primeira consultoria no aba anterior
                </p>
              </div>
            ) : (
              <div className="grid gap-4">
                {contentList.map(content => (
                  <div key={content.id} className="p-6 bg-zinc-900 rounded-lg border border-zinc-800 hover:border-zinc-700 transition-colors space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-lg text-zinc-100">{content.title}</h3>
                        <p className="text-sm text-zinc-500">
                          Modo: <span className="text-zinc-400">{content.mode}</span>
                        </p>
                      </div>
                      <span className="text-xs px-3 py-1 rounded-full bg-zinc-800 text-zinc-300">
                        {content.metadata?.tags?.join(', ') || 'sem tags'}
                      </span>
                    </div>

                    <p className="text-sm text-zinc-400 line-clamp-3">{content.content}</p>

                    <div className="text-xs text-zinc-600">
                      {content.metadata?.createdAt && (
                        <>Criado em: {new Date(content.metadata.createdAt.toMillis?.() || 0).toLocaleDateString()}</>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 3: PERFIL */}
        {activeTab === 'profile' && (
          <section className="space-y-6">
            <h2 className="text-2xl font-bold">Meu Perfil</h2>

            {userProfile ? (
              <div className="bg-zinc-900 p-8 rounded-xl border border-zinc-800 space-y-6">
                <div className="space-y-2">
                  <p className="text-sm text-zinc-500">Nome</p>
                  <p className="text-xl font-medium">{userProfile.displayName}</p>
                </div>

                <div className="space-y-2">
                  <p className="text-sm text-zinc-500">ID do Utilizador</p>
                  <p className="text-sm font-mono text-zinc-400">{userProfile.id}</p>
                </div>

                <div className="space-y-2">
                  <p className="text-sm text-zinc-500">Preferências</p>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-zinc-950 rounded border border-zinc-800">
                      <p className="text-xs text-zinc-600">Linguagem</p>
                      <p className="font-medium">{userProfile.preferences?.language || 'pt-PT'}</p>
                    </div>
                    <div className="p-3 bg-zinc-950 rounded border border-zinc-800">
                      <p className="text-xs text-zinc-600">Tema</p>
                      <p className="font-medium">{userProfile.preferences?.theme || 'dark'}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-sm text-zinc-500">Estatísticas</p>
                  <div className="p-3 bg-zinc-950 rounded border border-zinc-800">
                    <p className="font-medium">{userProfile.metadata?.totalPrompts || 0} prompts enviados</p>
                  </div>
                </div>

                <button
                  onClick={handleUpdateProfile}
                  className="w-full px-6 py-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 transition-colors font-medium"
                >
                  Atualizar Perfil
                </button>
              </div>
            ) : (
              <div className="text-center py-12 bg-zinc-900 rounded-lg border border-zinc-800">
                <p className="text-zinc-400">Carregando perfil...</p>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  )
}

/**
 * COMO USAR ESTE COMPONENTE:
 * 
 * import CompleteIntegrationExample from './examples/CompleteIntegrationExample'
 * 
 * function App() {
 *   return <CompleteIntegrationExample />
 * }
 * 
 * FUNCIONALIDADES DEMONSTRADAS:
 * 1. ✅ Geração de conteúdo com Gemini
 * 2. ✅ Salvamento automático em Firestore
 * 3. ✅ Listagem de conteúdo público
 * 4. ✅ Gerenciamento de perfil
 * 5. ✅ Loading states e progress
 * 6. ✅ Tratamento de erros
 * 7. ✅ Validação de input
 */
