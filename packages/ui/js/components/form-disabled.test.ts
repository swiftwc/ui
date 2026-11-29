import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import '../client/index.ts'

beforeEach(() => document.body.replaceChildren())

afterEach(() => vi.restoreAllMocks())

const flush = () => new Promise((r) => setTimeout(r))

// The shadow roots are closed, so capture each one as it is attached.
function mount(markup: string) {
  const attachShadow = vi.spyOn(Element.prototype, 'attachShadow')

  document.body.insertAdjacentHTML('beforeend', `<fieldset>${markup}</fieldset>`)

  const fieldset = document.body.lastElementChild as HTMLFieldSetElement,
    root = attachShadow.mock.results.at(-1)?.value as ShadowRoot

  return { fieldset, root }
}

describe('formDisabledCallback', () => {
  // toggle-view and picker-view have no form controls inside their shadow roots, so there is nothing to toggle there.
  for (const [tag, markup, controls] of [
    ['text-field', '<text-field name="t"></text-field>', 'input'],
    ['date-picker', '<date-picker name="t"></date-picker>', 'input'],
  ] as const) {
    test(`${tag}: inner ${controls}s follow the disabled state of a parent fieldset`, async () => {
      const { fieldset, root } = mount(markup)
      await flush()

      const inner = () => [...root.querySelectorAll(controls)]
      expect(inner().length).toBeGreaterThan(0)

      fieldset.disabled = true
      await flush()
      expect(inner().every((el) => el.hasAttribute('disabled'))).toBe(true)

      fieldset.disabled = false
      await flush()
      expect(inner().some((el) => el.hasAttribute('disabled'))).toBe(false)
    })
  }
})
