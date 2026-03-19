import path from 'path'

import { defineConfig } from 'vite'
import eslint from 'vite-plugin-eslint'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [
    eslint(),
    vue(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    lib: {
      entry: path.resolve(__dirname, 'src/main-wc.ts'),
      name: 'ValiantApp',
      formats: ['iife'],
      fileName: () => 'valiant-app.js',
    },
    cssCodeSplit: false,
  },
})

