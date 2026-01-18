// ============================================================================
// EXEMPLO: Hook Customizado para Consumir a Camada de Dados
// ============================================================================
// Arquivo: src/hooks/useGeminiConsultation.js

import { useState, useCallback } from 'react'
import { generateAndSaveContent } from '../services/geminiService'
import { getUserProfile, saveUserProfile } from '../services/databaseService'
import { getCurrentUserId } from '../config/firebaseConfig'

/**
 * Hook para gerenciar geração de conteúdo com Gemini
 * Integra automáticamente com Firestore
 */
export function useGeminiConsultation() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)
  const [progress, setProgress] = useState(0)

  /**
   * Gerar consultoria
   * @param {string} prompt Pergunta do utilizador
   * @param {string} mode SALES | TECHNICAL | MARKETING
   * @param {string} systemInstruction Instrução customizada
   */
  const generateConsultation = useCallback(
    async (prompt, mode, systemInstruction) => {
      setLoading(true)
      setError(null)
      setProgress(0)

      try {
        // Validação inicial
        if (!prompt?.trim()) {
          throw new Error('O prompt não pode estar vazio')
        }

        if (!mode || !['SALES', 'TECHNICAL', 'MARKETING'].includes(mode)) {
          throw new Error('Modo inválido. Use SALES, TECHNICAL ou MARKETING')
        }

        const userId = getCurrentUserId()
        if (!userId) {
          throw new Error('Utilizador não autenticado')
        }

        setProgress(25) // Iniciado

        // Gerar conteúdo e salvar em Firestore
        const consultationResult = await generateAndSaveContent(
          prompt,
          mode,
          systemInstruction,
          {
            updateProfile: true,
          }
        )

        setProgress(75) // Conteúdo gerado

        // Atualizar perfil local
        const profile = await getUserProfile()
        if (profile) {
          const updatedProfile = {
            ...profile,
            promptHistory: [
              ...(profile.promptHistory || []),
              consultationResult.contentId,
            ].slice(-50),
          }
          await saveUserProfile(updatedProfile)
        }

        setProgress(100) // Concluído
        setResult({
          contentId: consultationResult.contentId,
          title: consultationResult.content.title,
          content: consultationResult.response.text,
          mode,
          tokensUsed: consultationResult.response.totalTokens,
          duration: consultationResult.response.duration,
          timestamp: new Date().toISOString(),
        })

        return consultationResult
      } catch (err) {
        const errorMsg = err.message || 'Erro ao gerar consultoria'
        setError(errorMsg)
        console.error('✗ Erro:', err)
        throw err
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const clearResult = useCallback(() => {
    setResult(null)
    setError(null)
    setProgress(0)
  }, [])

  return {
    // Estado
    loading,
    error,
    result,
    progress,

    // Métodos
    generateConsultation,
    clearResult,

    // Helpers
    isSuccess: !!result && !error,
    isEmpty: !result && !error && !loading,
  }
}

// ============================================================================
// EXEMPLO DE USO NO COMPONENTE
// ============================================================================

/**
 * Componente que usa o hook acima
 */
function ConsultationForm({ modes }) {
  const { loading, error, result, progress, generateConsultation, clearResult } =
    useGeminiConsultation()

  const [formData, setFormData] = useState({
    prompt: '',
    mode: 'SALES',
  })

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.prompt.trim()) {
      alert('Digite uma pergunta')
      return
    }

    const systemInstruction = modes[formData.mode]?.systemInstruction || ''
    await generateConsultation(formData.prompt, formData.mode, systemInstruction)
  }

  return (
    <div className="space-y-6">
      {/* Formulário */}
      {!result && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-200 mb-2">
              Selecione o tipo de consultoria
            </label>
            <select
              value={formData.mode}
              onChange={e => setFormData({ ...formData, mode: e.target.value })}
              disabled={loading}
              className="w-full px-4 py-2 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-100"
            >
              {Object.entries(modes).map(([key, mode]) => (
                <option key={key} value={key}>
                  {mode.name} - {mode.description}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-200 mb-2">
              Sua pergunta
            </label>
            <textarea
              value={formData.prompt}
              onChange={e => setFormData({ ...formData, prompt: e.target.value })}
              disabled={loading}
              placeholder="Digite sua pergunta de consultoria gastronômica..."
              rows={4}
              className="w-full px-4 py-3 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-100 placeholder-zinc-500 focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700"
            />
          </div>

          {/* Barra de progresso */}
          {loading && (
            <div className="w-full bg-zinc-800 rounded-full h-2 overflow-hidden">
              <div
                className="bg-zinc-500 h-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          {/* Mensagem de erro */}
          {error && (
            <div className="p-4 rounded-lg border border-red-500/30 bg-red-500/10">
              <p className="text-sm text-red-300">
                <strong>Erro:</strong> {error}
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full px-6 py-3 rounded-lg bg-zinc-800 text-zinc-100 font-medium transition-all duration-200 hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? `Gerando... ${progress}%` : 'Gerar Consultoria'}
          </button>
        </form>
      )}

      {/* Resultado */}
      {result && (
        <div className="space-y-4">
          <div className="p-6 rounded-lg border border-zinc-800 bg-zinc-900/50">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold text-zinc-50">
                  {result.title}
                </h3>
                <p className="text-sm text-zinc-500 mt-1">
                  Modo: <span className="font-medium text-zinc-400">{result.mode}</span>
                  {' '} • {' '}
                  Tokens: <span className="font-medium text-zinc-400">{result.tokensUsed}</span>
                  {' '} • {' '}
                  Tempo: <span className="font-medium text-zinc-400">{result.duration}ms</span>
                </p>
              </div>
            </div>

            <div className="prose prose-invert max-w-none text-sm leading-relaxed">
              {result.content}
            </div>

            <div className="mt-6 flex gap-3 pt-4 border-t border-zinc-800">
              <button
                onClick={clearResult}
                className="flex-1 px-4 py-2 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 transition-all duration-200"
              >
                Nova Consultoria
              </button>
              <button
                onClick={() => navigator.clipboard.writeText(result.content)}
                className="flex-1 px-4 py-2 rounded-lg bg-zinc-800 text-zinc-100 hover:bg-zinc-700 transition-all duration-200"
              >
                Copiar Conteúdo
              </button>
            </div>
          </div>

          {/* Informações sobre salvamento */}
          <div className="p-4 rounded-lg border border-green-500/30 bg-green-500/10">
            <p className="text-sm text-green-300">
              ✓ Conteúdo salvo em Firestore (ID: {result.contentId})
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export default ConsultationForm

// ============================================================================
// EXEMPLO DE INTEGRAÇÃO NO APP.JSX
// ============================================================================

/*
import ConsultationForm from './components/ConsultationForm'
import { MODES } from './types/schema'

function App() {
  return (
    <div className="min-h-screen bg-zinc-950">
      <ConsultationForm modes={MODES} />
    </div>
  )
}
*/
