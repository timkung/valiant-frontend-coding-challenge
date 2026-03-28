module.exports = {
  extends: [
    'standard',
    'plugin:vue/vue3-recommended',
    'plugin:cypress/recommended',
  ],
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    parser: require('@typescript-eslint/parser'),
  },
  plugins: [
    '@typescript-eslint',
  ],
  // Used by eslint-plugin-tailwindcss for every file (including Vite’s virtual SFC chunks).
  settings: {
    tailwindcss: {
      whitelist: [
        'calculator-panel',
        'sentence-fields',
        'sentence',
        'sentence-line',
        'sentence-chunk',
        'sentence-control',
        'sentence-control--amount',
        'sentence-control--purpose',
        'sentence-control--frequency',
        'sentence-control--term',
      ],
    },
  },
  overrides: [
    {
      files: [
        './index.html',
        './src/**/*.{js,ts,vue}',
      ],
      plugins: ['tailwindcss'],
      extends: ['plugin:tailwindcss/recommended'],
      rules: {
        // Rule options win over `settings` (see eslint-plugin-tailwindcss `getOption`).
        'tailwindcss/no-custom-classname': [
          'warn',
          {
            whitelist: [
              'calculator-panel',
              'sentence-fields',
              'sentence',
              'sentence-line',
              'sentence-chunk',
              'sentence-control',
              'sentence-control--amount',
              'sentence-control--purpose',
              'sentence-control--frequency',
              'sentence-control--term',
            ],
          },
        ],
      },
    },
    {
      files: ['**/*.d.ts'],
      rules: {
        // Ambient interfaces (e.g. ImportMetaEnv) are used by TypeScript only.
        'no-unused-vars': 'off',
      },
    },
    {
      files: [
        'tests/unit/**',
      ],
      plugins: [
        'vitest',
      ],
      extends: [
        'plugin:vitest/recommended',
      ],
      globals: {
        ...require('eslint-plugin-vitest').environments.env.globals,
      },
      rules: {
        // Inline `defineComponent` wrappers for v-model are normal in unit tests.
        'vue/one-component-per-file': 'off',
      },
    },
  ],
  rules: {
    'array-bracket-spacing': ['error', 'never'],
    'comma-dangle': ['error', {
      arrays: 'always-multiline',
      objects: 'always-multiline',
      imports: 'always-multiline',
      exports: 'always-multiline',
      functions: 'never',
    }],
    'object-curly-spacing': ['error', 'always'],
    'no-console': 'warn',
    'no-debugger': 'warn',
    'vue/array-bracket-spacing': ['error', 'never'],
    'vue/comma-dangle': ['error', {
      arrays: 'always-multiline',
      objects: 'always-multiline',
      functions: 'never',
    }],
    'vue/object-curly-spacing': ['error', 'always'],
  },
}
