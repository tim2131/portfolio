import js from '@eslint/js'
import vue from 'eslint-plugin-vue'
import globals from 'globals'

export default [
  { ignores: ['assets/', 'design-system/', 'design-system-src/', 'node_modules/'] },
  js.configs.recommended,
  ...vue.configs['flat/essential'],
  { languageOptions: { globals: { ...globals.browser } } },
  { files: ['tests/**', 'tools/**', '*.js'], languageOptions: { globals: { ...globals.node } } },
  {
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrors: 'none' }],
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-irregular-whitespace': 'off', // 文案會用全形空白
      'vue/multi-word-component-names': 'off',
    },
  },
]
