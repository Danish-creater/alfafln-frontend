import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // share-app.bat: other PCs reach the API through this server (set VITE_API_BASE_URL=/api/v1),
    // so only port 5173 has to be open; the API keeps running on this PC at port 8080.
    proxy: { '/api': { target: process.env.API_PROXY ?? 'http://localhost:8080', changeOrigin: true } },
    // the free Cloudflare quick tunnel gives a random *.trycloudflare.com address
    allowedHosts: ['.trycloudflare.com'],
  },
})
