/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base: './' — относительные пути, сборка работает и в корне домена (Vercel, Netlify),
// и в подпапке (GitHub Pages: https://<user>.github.io/<repo>/).
export default defineConfig({
  base: './',
  plugins: [react()],
  test: { environment: 'node' },
})
