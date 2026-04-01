import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // If your folder is named 'cinematrix', use '/cinematrix/'
  // If you want it to work ANYWHERE, use './' (with a dot)
  base: './', 
  css: {
    postcss: './postcss.config.js',
  },
})