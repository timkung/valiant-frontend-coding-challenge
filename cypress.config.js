import { defineConfig } from 'cypress'
import vitePreprocessor from 'cypress-vite'

export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:5173',
    // App is `<valiant-app>` (Vue custom element); form controls live in shadow DOM.
    includeShadowDom: true,
    setupNodeEvents (on, config) {
      on('file:preprocessor', vitePreprocessor())
    },
    specPattern: 'tests/e2e/specs/**',
    supportFile: 'tests/e2e/support/e2e.js',
  },
})
