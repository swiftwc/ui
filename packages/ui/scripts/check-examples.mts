// Lints every `@example` in the component sources with the swiftwc structure rules, so a wrong
// parent, an unknown attribute value or a clashing slot in an example fails here and not on the docs page.
import html from '@html-eslint/eslint-plugin'
import parser from '@html-eslint/parser'
import swiftwc from '@swiftwc/eslint-plugin/html/en'
import { ESLint } from 'eslint'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = join(import.meta.dirname, '../js/components')

const eslint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: [
    {
      files: ['**/*.html'],
      languageOptions: { parser },
      plugins: { html, swiftwc },
      language: 'html/html',
      rules: { 'swiftwc/allowed-tags': 'error', 'swiftwc/valid-attribute-values': 'error', 'swiftwc/no-slot-overwrite': 'error' },
    },
  ],
})

let count = 0,
  failures = 0

for (const file of readdirSync(dir).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'))) {
  for (const [, example] of readFileSync(join(dir, file), 'utf8').matchAll(/^ \* @example (.+?)(?: — .*)?$/gm)) {
    count++

    // <v-keyboard> is only valid in <body>, so an example that is just the keyboard is checked inside one
    const [{ messages }] = await eslint.lintText(example.startsWith('<v-keyboard') ? `<body>${example}</body>` : example, { filePath: 'example.html' })

    for (const { message } of messages) {
      failures++
      console.error(`${file}: ${message}\n  ${example.slice(0, 120)}`)
    }
  }
}

console.log(`${count} examples checked, ${failures} problems`)
process.exitCode = failures ? 1 : 0
