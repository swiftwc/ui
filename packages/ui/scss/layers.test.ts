import postcss, { type AtRule, type Container } from 'postcss'
import { compile } from 'sass'
import { describe, expect, it } from 'vitest'

// The cascade layers of the compiled CSS. The declared order is tested in `index.test.ts`.
const { css } = compile(`${import.meta.dirname}/index.scss`, { logger: { debug() {}, warn() {} } }),
  root = postcss.parse(css)

// At-rules that do not take part in the cascade, so they may sit outside a layer.
const NOT_CASCADE = new Set(['property', 'keyframes', 'position-try', 'font-face'])

const isLayer = (node: postcss.ChildNode): node is AtRule => node.type === 'atrule' && node.name === 'layer'

describe('layers', () => {
  it('declares every layer that rules use, and uses every layer it declares', () => {
    const declared = new Set<string>(),
      used = new Set<string>()

    for (const node of root.nodes) {
      if (!isLayer(node)) continue

      if (node.params === 'sw') node.walkAtRules('layer', (inner) => inner.params.split(',').forEach((name) => declared.add(name.trim())))
      else if (node.params.startsWith('sw.')) used.add(node.params.slice('sw.'.length))
    }

    expect(
      [...used].filter((name) => !declared.has(name)),
      'used but not declared'
    ).toEqual([])
    expect(
      [...declared].filter((name) => !used.has(name)),
      'declared but unused'
    ).toEqual([])
  })

  it('has nothing outside `@layer sw`, apart from at-rules that are not part of the cascade', () => {
    const outside = root.nodes.flatMap((node) => {
      if (isLayer(node) && (node.params === 'sw' || node.params.startsWith('sw.'))) return []
      if (node.type === 'atrule' && NOT_CASCADE.has(node.name)) return []
      // `@media` blocks that only hold those at-rules (the colour palette's `@property` variants)
      if (node.type === 'atrule' && node.name === 'media' && (node as Container).nodes?.every((child) => child.type === 'atrule' && NOT_CASCADE.has((child as AtRule).name))) return []

      return [node.type === 'rule' ? node.selector : node.type === 'atrule' ? `@${node.name} ${node.params}` : node.type]
    })

    expect(outside).toEqual([])
  })

  // An important rule in an earlier layer beats later layers and the app's own CSS, so each one has to be deliberate.
  it('uses `!important` only in the places listed here', () => {
    const found: Record<string, number> = {}

    for (const node of root.nodes)
      if (isLayer(node) && node.params.startsWith('sw.'))
        node.walkDecls((decl) => {
          if (decl.important) found[node.params.slice('sw.'.length)] = (found[node.params.slice('sw.'.length)] ?? 0) + 1
        })

    // `body { touch-action: none }`; `mask-image: none` twice and `pointer-events: none` in the navigation bars
    expect(found).toEqual({ 'sw-base': 1, 'sw-components': 3 })
  })
})
