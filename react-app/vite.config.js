import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Builds everything into one dist/index.html, so GitHub Pages and the Claude page need just one file.
export default defineConfig({ plugins: [react(), viteSingleFile()], base: './', build: { outDir: 'dist', chunkSizeWarningLimit: 3000 } })
