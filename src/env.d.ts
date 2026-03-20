/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL for the Express API (`backend/index.js`), no trailing slash. */
  readonly VITE_API_BASE_URL?: string
}

// `*.vue` shim lives in root `shims-vue.d.ts` (included by tsconfig) for consistent IDE + vue-tsc resolution.
