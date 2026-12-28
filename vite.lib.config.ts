import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  build: {
    outDir: 'dist-lib',
    lib: {
      entry: fileURLToPath(new URL('./src/lib-entry.ts', import.meta.url)),
      formats: ['es'],
      fileName: () => 'lumen-glass.js',
    },
    rollupOptions: {
      external: ['vue', '@vueuse/core', '@thegw/liquidglass-vue'],
      output: {
        assetFileNames: asset => asset.name?.endsWith('.css') ? 'lumen-glass.css' : '[name][extname]',
      },
    },
  },
})
