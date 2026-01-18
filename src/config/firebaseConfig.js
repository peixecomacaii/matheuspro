// ============================================================================
// FIREBASE CONFIG - Inicialização e Módulos
// ============================================================================
// Arquivo: src/config/firebaseConfig.js
// Propósito: Configurar Firebase App, Firestore e Auth com SDK modular v11+

import { initializeApp } from 'firebase/app'
import {
  getFirestore,
  connectFirestoreEmulator,
  initializeFirestore,
} from 'firebase/firestore'
import {
  getAuth,
  connectAuthEmulator,
  signInAnonymously,
  signInWithCustomToken,
} from 'firebase/auth'

// ============================================================================
// CONFIGURAÇÃO DO FIREBASE
// ============================================================================

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

// ============================================================================
// INICIALIZAR FIREBASE APP
// ============================================================================

export const firebaseApp = initializeApp(firebaseConfig)

// ============================================================================
// INICIALIZAR FIRESTORE COM CONFIGURAÇÕES OTIMIZADAS
// ============================================================================

export const db = initializeFirestore(firebaseApp, {
  // Habilitar cache persistente (funciona em PWA e aplicações instaladas)
  cacheSizeBytes: 50 * 1024 * 1024, // 50MB
  experimentalForceLongPolling: false, // Usar WebSocket por padrão
})

// ============================================================================
// INICIALIZAR AUTHENTICATION
// ============================================================================

export const auth = getAuth(firebaseApp)

// ============================================================================
// EMULADORES (Desenvolvimento Local)
// ============================================================================

// Descomente para usar emuladores locais em desenvolvimento
if (import.meta.env.MODE === 'development' && import.meta.env.VITE_USE_EMULATORS === 'true') {
  try {
    // Firestore Emulator: localhost:8080
    connectFirestoreEmulator(db, 'localhost', 8080)
    console.log('✓ Firestore Emulator conectado')

    // Auth Emulator: localhost:9099
    connectAuthEmulator(auth, 'http://localhost:9099')
    console.log('✓ Auth Emulator conectado')
  } catch (error) {
    console.log('ℹ️ Emuladores já conectados ou não disponíveis')
  }
}

// ============================================================================
// CONSTANTES DA APLICAÇÃO
// ============================================================================

export const APP_CONFIG = {
  // ID único da aplicação (usado no caminho de artifacts)
  appId: import.meta.env.VITE_APP_ID || 'matheuspro-default',

  // Versão da API Gemini
  geminiModel: 'gemini-2.5-flash-preview-09-2025',
  geminiApiKey: import.meta.env.VITE_GEMINI_API_KEY,

  // Configurações de rate limiting
  rateLimit: {
    maxRequests: 10,
    windowMs: 60000, // 1 minuto
  },

  // Configurações de storage
  fileSize: {
    maxFileSize: 5 * 1024 * 1024, // 5MB
    allowedTypes: ['image/jpeg', 'image/png', 'application/pdf'],
  },
}

// ============================================================================
// FUNÇÕES DE AUTENTICAÇÃO
// ============================================================================

/**
 * Fazer login anônimo no Firebase
 * @returns {Promise<User>} Utilizador autenticado
 */
export async function authenticateAnonymously() {
  try {
    if (!auth.currentUser) {
      const userCredential = await signInAnonymously(auth)
      console.log('✓ Autenticação anônima bem-sucedida:', userCredential.user.uid)
      return userCredential.user
    }
    return auth.currentUser
  } catch (error) {
    console.error('✗ Erro na autenticação anônima:', error)
    throw new Error(`Falha na autenticação: ${error.message}`)
  }
}

/**
 * Fazer login com token customizado
 * @param {string} customToken Token JWT customizado
 * @returns {Promise<User>} Utilizador autenticado
 */
export async function authenticateWithToken(customToken) {
  try {
    const userCredential = await signInWithCustomToken(auth, customToken)
    console.log('✓ Autenticação com token bem-sucedida:', userCredential.user.uid)
    return userCredential.user
  } catch (error) {
    console.error('✗ Erro na autenticação com token:', error)
    throw new Error(`Falha na autenticação: ${error.message}`)
  }
}

/**
 * Obter utilizador atual
 * @returns {User|null} Utilizador ou null
 */
export function getCurrentUser() {
  return auth.currentUser
}

/**
 * Obter UID do utilizador atual
 * @returns {string|null} UID ou null
 */
export function getCurrentUserId() {
  return auth.currentUser?.uid || null
}

// ============================================================================
// EXPORTAÇÃO
// ============================================================================

export default firebaseApp
