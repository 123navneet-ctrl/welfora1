import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { handleChatRequest, handleHealthRequest } from './server/geminiService.js'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  return {
    plugins: [
      react(),
      {
        name: 'welfora-chat-api',
        configureServer(server) {
          server.middlewares.use('/api/chat', (req, res) => {
            handleChatRequest(req, res)
          })
          server.middlewares.use('/api/health', (req, res) => {
            handleHealthRequest(req, res)
          })
        },
        configurePreviewServer(server) {
          server.middlewares.use('/api/chat', (req, res) => {
            handleChatRequest(req, res)
          })
          server.middlewares.use('/api/health', (req, res) => {
            handleHealthRequest(req, res)
          })
        },
      },
    ],
    build: {
      outDir: 'dist',
      sourcemap: mode !== 'production',
      rollupOptions: {
        output: {
          manualChunks: {
            'react-vendor': ['react', 'react-dom', 'react-router-dom'],
            'state-vendor': ['zustand'],
          },
        },
      },
    },
  }
})
