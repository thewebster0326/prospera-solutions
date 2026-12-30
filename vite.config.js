import { defineConfig } from 'vite'

// Relative base so the build works on GitHub Pages and on the client's own domain.
export default defineConfig({ base: './', build: { chunkSizeWarningLimit: 900 } })
