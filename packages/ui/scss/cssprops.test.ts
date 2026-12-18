import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// The CSS custom properties an app can set, against the `@cssprop` lines in the component sources (they become the editor hints and the docs).
// What counts as one an app can set: the SCSS reads it as `var(--name,)` and nothing in the library sets it.
// Convention: a name with a second double dash (`--list--item-color`) is wiring inside the library, so it is never documented and apps never set it.
const root = join(import.meta.dirname, '..')

// Hooks that are deliberately not documented (`--itemborder` is set on a part inside a closed shadow root, so its effect cannot be seen from outside).
// Remove an entry when it gets an `@cssprop`.
const INTERNAL = new Set(['--itemborder', '--tab-bar-translate'])

// Properties the library sets a default for (so they do not look like unset hooks) that apps are told to set.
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

const read = (dir: string, ext: RegExp) => files(dir, ext).map((file) => readFileSync(file, 'utf8')),
  // Commented-out code does not count as a use.
  stripComments = (text: string) =>
    text
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/.*$/gm, '')
      .replace(/([;{,])\s*\/\/.*$/gm, '$1'),
  isInternalName = (name: string) => /[a-z0-9]--/.test(name),
  all = (texts: string[], pattern: RegExp) => texts.flatMap((text) => [...text.matchAll(pattern)].map((match) => match[1]))

const scss = read(join(root, 'scss'), /\.scss$/).map(stripComments),
  js = read(join(root, 'js'), /\.ts$/)

// What apps can set: read with an empty fallback.
const hooks = new Set(all(scss, /var\(\s*(--[\w-]+)\s*,\s*\)/g).filter((name) => !isInternalName(name)))

// What the library sets itself: declarations, names passed to mixins as strings, names written from TypeScript.
const own = new Set([...all(scss, /(?<![\w-])(--[\w-]+)\s*:/g), ...all(scss, /['"](--[\w-]+)['"]/g), ...all(js, /['"`](--[\w-]+)['"`]/g)])

const documented = new Set(all(js, /@cssprop(?:erty)?\s*(?:\{[^}]*\})?\s*(--[\w-]+)/g)),
  used = new Set(all(scss, /(--[\w-]+)/g))

describe('css properties', () => {
  it('documents every property an app can set', () => {
    expect([...hooks].filter((name) => !own.has(name) && !documented.has(name) && !INTERNAL.has(name)).sort()).toEqual([])
  })

  it('documents the properties that have a default', () => {
    expect(REQUIRED.filter((name) => !documented.has(name))).toEqual([])
  })

  it('has no @cssprop for a property the SCSS no longer uses', () => {
    expect([...documented].filter((name) => !used.has(name) && !js.some((text) => text.includes(`'${name}'`))).sort()).toEqual([])
  })

  it('does not document internal names (a second double dash)', () => {
    expect([...documented].filter(isInternalName).sort()).toEqual([])
  })

  it('has no entry in INTERNAL that is documented or gone', () => {
    expect([...INTERNAL].filter((name) => documented.has(name) || !hooks.has(name) || own.has(name)).sort()).toEqual([])
  })

  it('has example and docs pages that set no internal name', () => {
    const pages = [join(root, '../../apps/examples'), join(root, '../../apps/docs')].flatMap((dir) =>
      files(dir, /\.(html|md)$/).filter((file) => !/node_modules|public\/showcase|\.vitepress|generated/.test(file))
    )

    expect([...new Set(pages.flatMap((file) => all([readFileSync(file, 'utf8')], /(--[a-z][\w-]*[a-z0-9]--[\w-]+)\s*:/g).map((name) => `${name} in ${file}`)))].sort()).toEqual([])
  })
})
