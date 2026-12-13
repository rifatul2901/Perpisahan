import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' membuat build statis tetap jalan di root Vercel/Netlify
// maupun saat dibuka dari subfolder.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
  },
})
