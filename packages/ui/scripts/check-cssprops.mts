// Finds the CSS custom properties an author can set (the SCSS reads them as `var(--name,)` and nothing in the library sets them)
// and checks that each one has an `@cssprop` line on a component, so the editor hint and the docs page list it.
// Also fails when an `@cssprop` names a property that no SCSS file uses any more.
// Convention: a name with a second double dash (`--list--item-color`) is wiring inside the library and is never documented or set by apps.
// `INTERNAL` lists hooks that are deliberately not documented; remove an entry when it gets an `@cssprop`.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')

// Hooks that are wiring between the library's own rules, or whose effect cannot be seen from outside (they are set on a part inside a closed shadow root).
const INTERNAL = new Set<string>(['--itemborder', '--tab-bar-translate'])

// Author-facing properties that the library sets a default for (so they do not show up as unset hooks).
const REQUIRED = [
  '--nav-split-view-sidebar-inline-size',
  '--nav-split-view-content-inline-size',
  '--liquid-glass-bg-lch',
  '--liquid-glass-bg-alpha',
  '--liquid-glass-bg-lch-dark',
  '--liquid-glass-bg-alpha-dark',
  '--liquid-glass-backdrop-filter',
]

const files = (dir: string, ext: RegExp): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? files(path, ext) : ext.test(name) && !/\.test\.ts$/.test(name) ? [path] : []
  })

// Commented-out code does not count as a use.
const stripComments = (text: string) =>
  text
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/([;{,])\s*\/\/.*$/gm, '$1')

const scss = files(join(root, 'scss'), /\.scss$/).map((file) => stripComments(readFileSync(file, 'utf8'))),
  js = files(join(root, 'js'), /\.ts$/).map((file) => readFileSync(file, 'utf8'))

// What authors can set: read with an empty fallback.
const isInternalName = (name: string) => /[a-z0-9]--/.test(name)

const hooks = new Set(scss.flatMap((text) => [...text.matchAll(/var\(\s*(--[\w-]+)\s*,\s*\)/g)].map((m) => m[1])).filter((name) => !isInternalName(name)))

// What the library sets itself: declarations, names passed to mixins as strings, names written from TypeScript.
const own = new Set([
  ...scss.flatMap((text) => [...text.matchAll(/(?<![\w-])(--[\w-]+)\s*:/g), ...text.matchAll(/['"](--[\w-]+)['"]/g)].map((m) => m[1])),
  ...js.flatMap((text) => [...text.matchAll(/['"`](--[\w-]+)['"`]/g)].map((m) => m[1])),
])

const documented = new Set(js.flatMap((text) => [...text.matchAll(/@cssprop(?:erty)?\s*(?:\{[^}]*\})?\s*(--[\w-]+)/g)].map((m) => m[1]))),
  used = new Set(scss.flatMap((text) => [...text.matchAll(/(--[\w-]+)/g)].map((m) => m[1])))

// Public example pages and docs must not set wiring properties.
const pages = [join(root, '../../apps/examples'), join(root, '../../apps/docs')].flatMap((dir) =>
    files(dir, /\.(html|md)$/).filter((file) => !/node_modules|public\/showcase|\.vitepress|generated/.test(file))
  ),
  setByPages = [
    ...new Set(pages.flatMap((file) => [...readFileSync(file, 'utf8').matchAll(/(--[a-z][\w-]*[a-z0-9]--[\w-]+)\s*:/g)].map((m) => `${m[1]} (${file.slice(join(root, '../..').length + 1)})`))),
  ].sort()

const wired = [...documented].filter(isInternalName).sort(),
  missing = [...REQUIRED.filter((name) => !documented.has(name)), ...[...hooks].filter((name) => !own.has(name) && !documented.has(name) && !INTERNAL.has(name))].sort(),
  stale = [...documented].filter((name) => !used.has(name) && !js.some((text) => text.includes(`'${name}'`))).sort(),
  fixed = [...INTERNAL].filter((name) => documented.has(name) || !hooks.has(name) || own.has(name)).sort()

console.log(`${hooks.size} hooks read from SCSS, ${documented.size} documented, ${INTERNAL.size} internal`)

for (const name of missing) console.error(`missing: ${name} is read as a hook in the SCSS but has no @cssprop`)
for (const name of wired) console.error(`internal: @cssprop ${name} has a second double dash, which marks it as internal; rename it or drop the line`)
for (const use of setByPages) console.error(`internal: ${use} sets a property with a second double dash, which marks it as internal`)
for (const name of stale) console.error(`stale: @cssprop ${name} is not used in the SCSS`)
for (const name of fixed) console.error(`backlog: ${name} is documented or gone, remove it from INTERNAL`)

process.exit(missing.length + setByPages.length + wired.length + stale.length + fixed.length ? 1 : 0)
