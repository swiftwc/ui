// Writes the `index.ts` barrel of each folder below: one `export * from './file.ts'` per file, sorted by name,
// so the output is the same on every machine. Run it with `npm run codegen` after adding, removing or renaming a file.
// `defaultExports` folders hold one default export per file (a util, a decorator, a locale ...), so each file is
// also re-exported under its camelCase name: `export { default as clampInt } from './clamp-int.ts'`.
import { readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { camelCase } from 'es-toolkit'

const FOLDERS = [
  { dir: 'js/components' },
  { dir: 'js/events' },
  { dir: 'js/buses', defaultExports: true },
  { dir: 'js/i18n/locales', defaultExports: true },
  { dir: 'js/internal/template', defaultExports: true },
  { dir: 'js/internal/decorators', defaultExports: true },
  { dir: 'js/internal/utils', defaultExports: true },
]

for (const { dir, defaultExports } of FOLDERS) {
  const files = readdirSync(dir)
    .filter((name) => name.endsWith('.ts') && name !== 'index.ts' && !name.endsWith('.test.ts'))
    .sort() // plain code-unit order, not locale order, so it never differs between machines

  const lines = files.flatMap((file) => {
    const name = file.slice(0, -'.ts'.length)
    return [...(defaultExports ? [`export { default as ${name === '$' ? '$' : camelCase(name)} } from './${file}'`] : []), `export * from './${file}'`]
  })

  writeFileSync(join(dir, 'index.ts'), `${lines.join('\n')}\n`)
  console.log(`${dir}/index.ts (${files.length} files)`)
}
