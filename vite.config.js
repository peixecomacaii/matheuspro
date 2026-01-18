import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2020',
    minify: 'terser',
    sourcemap: false,
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-firebase': ['@firebase/app', '@firebase/firestore', '@firebase/auth'],
          'vendor-ui': ['lucide-react', 'react-markdown'],
          'vendor-ai': ['@google/generative-ai']
        }
      }
    }
  },
  server: {
    port: 5174,
    strictPort: false
  },
  preview: {
    port: 5174
  }
})
