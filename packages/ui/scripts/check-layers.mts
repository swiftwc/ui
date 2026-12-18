// Compiles the SCSS and checks the cascade layers of the result:
//  1. the declared order is the one below (a change here changes which rules win, so it has to be deliberate),
//  2. every layer that rules use is declared, and every declared layer is used,
//  3. nothing sits outside `@layer sw`, except at-rules that do not take part in the cascade (`@property`, `@keyframes`, `@position-try`),
//  4. `!important` appears only where it does today (an important rule in an earlier layer beats later layers and the app's own CSS).
// Usage: npm run check:layers -w @swiftwc/ui
import postcss, { type AtRule, type Container } from 'postcss'
import { join } from 'node:path'
import * as sass from 'sass'

const ORDER = ['sw-base', 'sw-components', 'sw-nav-components', 'sw-list-components', 'sw-tab-components', 'sw-utils', 'sw-colors', 'sw-actions', 'sw-transitions', 'sw-final']

// Where `!important` is used (layer: count). Add a line here only when the new use is meant to be unoverridable.
const IMPORTANT: Record<string, number> = { 'sw-base': 1, 'sw-components': 3 }

const NOT_CASCADE = new Set(['property', 'keyframes', 'position-try', 'font-face'])

const css = sass.compile(join(import.meta.dirname, '../scss/index.scss'), { quietDeps: true, logger: sass.Logger.silent }).css,
  root = postcss.parse(css),
  problems: string[] = []

const isLayer = (node: unknown): node is AtRule => (node as AtRule)?.type === 'atrule' && (node as AtRule).name === 'layer'

// 1. declared order: `@layer sw { @layer a, b, c; }`
const outer = root.nodes.find((node) => isLayer(node) && 'sw' === node.params && node.nodes),
  declared = (outer && isLayer(outer) ? outer.nodes?.find((node) => isLayer(node) && !node.nodes) : undefined) as AtRule | undefined,
  declaredOrder = declared?.params.split(',').map((name) => name.trim()) ?? []

if (JSON.stringify(declaredOrder) !== JSON.stringify(ORDER)) problems.push(`declared order is\n    ${declaredOrder.join(' > ')}\n  expected\n    ${ORDER.join(' > ')}`)

// 2 and 3. used layers, and what sits outside them
const used = new Set<string>(),
  important: Record<string, number> = {}

for (const node of root.nodes) {
  if (isLayer(node) && 'sw' === node.params) continue

  if (isLayer(node) && node.params.startsWith('sw.')) {
    const name = node.params.slice('sw.'.length)
    used.add(name)

    node.walkDecls((decl) => {
      if (decl.important) important[name] = (important[name] ?? 0) + 1
    })
    continue
  }

  if (node.type === 'atrule' && NOT_CASCADE.has(node.name)) continue

  // `@media` blocks that only hold non-cascade at-rules (the colour palette's `@property` variants)
  if (node.type === 'atrule' && node.name === 'media' && (node as Container).nodes?.every((child) => child.type === 'atrule' && NOT_CASCADE.has((child as AtRule).name))) continue

  problems.push(`outside any layer: ${node.type === 'rule' ? node.selector : node.type === 'atrule' ? `@${node.name} ${node.params}` : node.type}`)
}

for (const name of used) if (!declaredOrder.includes(name)) problems.push(`layer "${name}" is used but not declared`)
for (const name of declaredOrder) if (!used.has(name)) problems.push(`layer "${name}" is declared but nothing uses it`)

// 4. !important
for (const name of new Set([...Object.keys(important), ...Object.keys(IMPORTANT)]))
  if ((important[name] ?? 0) !== (IMPORTANT[name] ?? 0)) problems.push(`!important in ${name}: ${important[name] ?? 0}, expected ${IMPORTANT[name] ?? 0}`)

console.log(`${declaredOrder.length} layers declared, ${used.size} used, ${Object.values(important).reduce((a, b) => a + b, 0)} !important`)
for (const problem of problems) console.error(problem)

process.exit(problems.length ? 1 : 0)
