import html from '@html-eslint/eslint-plugin'
import parser from '@html-eslint/parser'
import swiftwc from '@swiftwc/eslint-plugin/html/en'
import tseslint from 'typescript-eslint'

export default [
  { ignores: ['node_modules/**', '.wireit/**'] },
  {
    // Structure and attribute values of the example pages
    files: ['**/*.html'],
    languageOptions: { parser },
    plugins: { html, swiftwc },
    language: 'html/html',
    rules: {
      'swiftwc/allowed-tags': 'error',
      'swiftwc/valid-attribute-values': 'error',
      'swiftwc/no-slot-overwrite': 'error',
    },
  },
  ...tseslint.configs.recommended.map((config) => ({ ...config, files: ['**/*.mts'] })),
]
