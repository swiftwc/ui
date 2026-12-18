// Publishes the example apps (apps/examples/<name>/) into the docs site as public/showcase/<name>/.
// Every folder in apps/examples is one app and is copied as a whole (page, optional app.mts, manifest, service worker, assets);
// the TypeScript files in the examples root are shared by all apps.
// In the examples the library comes from this repo (see apps/examples/vite.config.js); here the same package
// names are pointed at the CDN canary: a stylesheet link plus an import map, so the app code is copied unchanged.
// TypeScript files are compiled to .mjs with Node's own type stripping (so keep them to erasable syntax).
// Usage (in apps/docs): npm run codegen:showcase
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { extname } from 'node:path'

const SOURCE = new URL('../../examples/', import.meta.url),
  TARGET = new URL('../public/showcase/', import.meta.url),
  CDN = 'https://unpkg.com/@swiftwc/ui@canary',
  IMPORT_MAP = `<script type="importmap">\n      { "imports": { "@swiftwc/ui/client": "${CDN}/client" } }\n    </script>`

// Files in the examples root are shared by all apps (`main.mts`); they are published once, next to the app folders.
for (const file of readdirSync(SOURCE).filter((name) => /\.m?ts$/.test(name))) {
  writeFileSync(new URL(file.replace(/\.m?ts$/, '.mjs'), TARGET), stripTypeScriptTypes(readFileSync(new URL(file, SOURCE), 'utf8')))
  console.log(`showcase/${file}`)
}

const apps = readdirSync(SOURCE, { withFileTypes: true }).filter((entry) => entry.isDirectory() && !/^(\.|node_modules$)/.test(entry.name))

for (const app of apps) {
  const from = new URL(`${app.name}/`, SOURCE),
    to = new URL(`${app.name}/`, TARGET)

  rmSync(to, { recursive: true, force: true })
  mkdirSync(to, { recursive: true })

  for (const file of readdirSync(from, { recursive: true, withFileTypes: false }) as string[]) {
    const source = new URL(file, from),
      ext = extname(file)

    if (['.mts', '.ts'].includes(ext)) {
      writeFileSync(new URL(file.replace(/\.m?ts$/, '.mjs'), to), stripTypeScriptTypes(readFileSync(source, 'utf8')))
    } else if ('.html' === ext) {
      const html = readFileSync(source, 'utf8')
        .replace('href="@swiftwc/ui/css"', `href="${CDN}/css"`)
        .replace(/(src|href)="([^"]+)\.m?ts"/g, '$1="$2.mjs"')
        .replace(/(\s*)(<script type="module")/, `$1${IMPORT_MAP}$1$2`) // the import map must come before the first module script

      writeFileSync(new URL(file, to), html)
    } else {
      mkdirSync(new URL('.', new URL(file, to)), { recursive: true })
      cpSync(source, new URL(file, to), { recursive: true })
    }
  }

  console.log(`showcase/${app.name}`)
}
