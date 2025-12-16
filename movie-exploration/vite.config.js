// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Ye 3 lines daalne se model 100% download hoga
      '/huggingface': {
        target: 'https://huggingface.co',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/huggingface/, '')
      },
      '/resolve': {
        target: 'https://huggingface.co',
        changeOrigin: true,
        secure: false
      },
      '/models': {
        target: 'https://huggingface.co',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/models/, '/resolve/main')
      }
    }
  }
})