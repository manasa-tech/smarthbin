import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  server: { proxy: { "/news": { target: "https://news.google.com", changeOrigin: true, rewrite: (p) => p.replace(/^\/news/, "") } } },
  plugins: [react()],
})
