import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { compile } from 'sass'
import { describe, expect, it } from 'vitest'

// The values the docs list for each attribute, against the compiled CSS: every listed value should be one the CSS reacts to.
// Catches a range that grows in one place (the metadata, or an SCSS `@for` loop) and not the other, and values that only exist in a doc comment.
const { css } = compile(`${import.meta.dirname}/index.scss`, { logger: { debug() {}, warn() {} } }),
  data = JSON.parse(readFileSync(join(import.meta.dirname, '../html-data/en.json'), 'utf8')) as {
    globalAttributes: Attr[]
    tags: { name: string; attributes?: Attr[] }[]
    valueSets: { name: string; values: { name: string }[] }[]
  }

interface Attr {
  name: string
  valueSet?: string
  values?: { name: string }[]
}

// Values that are the default, so the CSS has no rule for them.
const DEFAULTS: Record<string, string[]> = {
  role: ['cancel', 'close'],
  'label-value-placement': ['auto'],
  'picker-style': ['automatic'],
}

const sources = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? sources(path) : /\.ts$/.test(name) && !/\.test\.ts$/.test(name) ? [readFileSync(path, 'utf8')] : []
  })

const js = sources(join(import.meta.dirname, '../js')).join('\n'),
  valueSets = new Map(data.valueSets.map((set) => [set.name, set.values.map((value) => value.name)]))

const names = (attr: string) => [attr, attr.replace(/:/g, '\\:')],
  hasValueRule = (attr: string, value: string) =>
    names(attr).some((name) => [`[${name}='${value}']`, `[${name}="${value}"]`, `[${name}=${value}]`, `[${name}~='${value}']`, `[${name}|='${value}']`].some((selector) => css.includes(selector))),
  hasAnyRule = (attr: string) => names(attr).some((name) => css.includes(`[${name}`))

// attribute name -> the values listed for it (the same attribute on several tags is checked once per list of values)
const lists = new Map<string, { attr: string; values: string[]; where: string[] }>()

for (const [owner, attrs] of [['global', data.globalAttributes] as const, ...data.tags.map((tag) => [tag.name, tag.attributes ?? []] as const)])
  for (const attr of attrs) {
    const values = attr.valueSet ? valueSets.get(attr.valueSet) : attr.values?.map((value) => value.name)
    if (!values?.length) continue

    const key = `${attr.name}|${values.join()}`
    lists.set(key, { attr: attr.name, values, where: [...(lists.get(key)?.where ?? []), owner] })
  }

describe('attribute values', () => {
  for (const { attr, values, where } of lists.values())
    it(`${attr} (${where.slice(0, 3).join(', ')}): every listed value has a CSS rule`, () => {
      if (!hasAnyRule(attr)) {
        // Handled in TypeScript, not CSS (`keyboard-type`, `toggle-style`, ...): the attribute must at least be read there.
        expect(js.includes(attr), `${attr} is in neither the CSS nor the TypeScript`).toBe(true)
        return
      }

      expect(values.filter((value) => !DEFAULTS[attr]?.includes(value) && !hasValueRule(attr, value))).toEqual([])
    })
})
