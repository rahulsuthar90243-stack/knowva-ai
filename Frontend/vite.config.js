import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const { VITE_API_URL } = loadEnv(mode, process.cwd(), '')

  return {
    devtools: {
      apply: 'serve',
    },
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        '/api': {
          target: VITE_API_URL,
          changeOrigin: true,
        },
      },
    },
  }
})
