import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@toast': fileURLToPath(new URL('./src/components/common/toast/index.jsx', import.meta.url)),
    },
  },
  server: {
    watch: {
      usePolling: true,
    },
    hmr: {
      clientPort: 8080,
    },
  },
})

