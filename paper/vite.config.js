import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { fileURLToPath } from 'node:url'
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  base: './',
  resolve: { alias: [{ find: /^papercraft\//, replacement: fileURLToPath(new URL('./papercraft/', import.meta.url)) }] },
  plugins: process.env.SINGLE ? [viteSingleFile()] : [],
  build: { chunkSizeWarningLimit: 5000, assetsInlineLimit: process.env.SINGLE ? 1e9 : 4096 },
})
