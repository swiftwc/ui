import { beforeEach, describe, expect, it } from 'vitest'
import { default as setStyle } from './set-style.ts'

beforeEach(() => document.body.replaceChildren())

describe('setStyle', () => {
  let el: HTMLDivElement

  beforeEach(() => {
    el = document.createElement('div')
  })

  const p = '--prop',
    v = '1rem'

  for (const [desc, [pre, what, imp, toBe]] of new Map([
    ['set', [, v, , `${p}: ${v};`]],
    ['set incorrect style', [`${p}:   ${v}    `, v, , `${p}:   ${v}    `]],
    ['enforce unimportant', [`${p}: ${v} !important;`, v, , `${p}: ${v};`]],
    ['enforce important', [`${p}: ${v};`, v, 'important', `${p}: ${v} !important;`]],
    // ['enforce ImPoRtAnT', [`${p}: ${v};`, v, 'ImPoRtAnT', `${p}: ${v} !important;`]],
    ['unset (null)', [`${p}: ${v};`, null, , '']],
    ['unset ("")', [`${p}: ${v};`, '', , '']],
    ['unset (undefined)', [`${p}: ${v};`, , , '']],
  ])) {
    it(desc, () => {
      if (pre) el.setAttribute('style', pre)

      // @ts-expect-error
      setStyle(p, what!, el, imp)

      expect(el.getAttribute('style')).toBe(toBe)
    })
  }
})
