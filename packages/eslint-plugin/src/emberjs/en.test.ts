import { describe, expect, it } from 'vitest'
import plugin from './en.ts'

// The Glimmer parser lives in the Ember app, not here, so the listeners are called with the node shapes the parser produces.
type Report = { messageId: string; data?: Record<string, string> }

const run = (rule: 'allowed-tags' | 'valid-attribute-values', node: object) => {
  const reports: Report[] = [],
    context = { report: (r: Report) => reports.push(r) },
    listeners = plugin.rules[rule].create(context as never) as Record<string, (n: object) => void>

  listeners.GlimmerElementNode(node)

  return reports
}

const text = (chars: string) => ({ type: 'GlimmerTextNode', chars }),
  mustache = { type: 'GlimmerMustacheStatement' },
  concat = { type: 'GlimmerConcatStatement' },
  attr = (name: string, value?: object) => ({ name, value }),
  el = (tag: string, attributes: object[], parent?: object) => ({ type: 'GlimmerElementNode', tag, attributes, parent })

describe('swiftwc/valid-attribute-values (emberjs)', () => {
  it('accepts allowed static values', () => {
    expect(run('valid-attribute-values', el('list-view', [attr('list-style', text('inset-grouped'))]))).toEqual([])
  })

  it('reports a static value that is not allowed', () => {
    const [report] = run('valid-attribute-values', el('list-view', [attr('list-style', text('bogus'))]))

    expect(report.messageId).toBe('invalidAttributeValue')
    expect(report.data).toMatchObject({ attr: 'list-style', tag: 'list-view', value: 'bogus', allowed: 'inset, inset-grouped, sidebar' })
  })

  it('looks customized built-ins up by their is value', () => {
    const [report] = run('valid-attribute-values', el('button', [attr('is', text('plain-button')), attr('control-size', text('huge'))]))

    expect(report.data).toMatchObject({ tag: 'button[is=plain-button]', value: 'huge' })
  })

  it('skips dynamic values', () => {
    expect(run('valid-attribute-values', el('list-view', [attr('list-style', mustache)]))).toEqual([])
    expect(run('valid-attribute-values', el('list-view', [attr('list-style', concat)]))).toEqual([])
  })

  it('skips role and empty values', () => {
    expect(run('valid-attribute-values', el('button', [attr('is', text('borderless-button')), attr('role', text('tab'))]))).toEqual([])
    expect(run('valid-attribute-values', el('v-stack', [attr('readable', text(''))]))).toEqual([])
  })
})

describe('swiftwc/allowed-tags (emberjs)', () => {
  const template = { type: 'GlimmerTemplate' }

  it('accepts a tag directly under a template or an allowed parent', () => {
    expect(run('allowed-tags', el('scroll-view', [], template))).toEqual([])
    expect(run('allowed-tags', el('scroll-view', [], el('navigation-stack', [], template)))).toEqual([])
  })

  it('skips control-flow blocks when looking for the parent', () => {
    const block = { type: 'GlimmerBlockStatement', parent: el('table-view', [], template) }

    expect(run('allowed-tags', el('button', [attr('is', text('table-row'))], block))).toEqual([])
  })

  it('reports a tag under a disallowed parent', () => {
    const [report] = run('allowed-tags', el('scroll-view', [], el('div', [], template)))

    expect(report.messageId).toBe('disallowedTag')
    expect(report.data).toMatchObject({ tag: 'scroll-view' })
  })
})
