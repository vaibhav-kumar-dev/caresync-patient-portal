import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base './' keeps the build working on GitHub Pages or any sub-path.
// three.js is only in lazy chunks (the 3D scenes), so its size doesn't affect first paint.
export default defineConfig({ base: './', plugins: [react(), tailwindcss()], build: { chunkSizeWarningLimit: 1000 } })
