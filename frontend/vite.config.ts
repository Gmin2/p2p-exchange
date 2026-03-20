import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    tailwindcss(),
  ],
  server: {
    proxy: {
      '/v2': {
        target: 'http://localhost:3999',
        changeOrigin: true,
      },
      '/extended': {
        target: 'http://localhost:3999',
        changeOrigin: true,
      },
    },
  },
})
