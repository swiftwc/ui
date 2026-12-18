import { beforeEach, describe, expect, test } from 'vitest'
import { page } from 'vitest/browser'
import '../client/index.ts'

beforeEach(() => document.body.replaceChildren())

const add = (html: string) => {
  document.body.insertAdjacentHTML('beforeend', html)
  return document.body.lastElementChild as HTMLElement
}

describe('prop', () => {
  test('an empty confirmation button gets a default label', async () => {
    const item = add('<tool-bar-item slot="confirmation-action"><button type="button"></button></tool-bar-item>')

    await expect.poll(() => item.querySelector('button>label-view[slot=placeholder]') !== null).toBe(true)
  })

  test('an empty cancellation button gets a default label', async () => {
    const item = add('<tool-bar-item slot="cancellation-action"><button type="button"></button></tool-bar-item>')

    await expect.poll(() => item.querySelector('button>label-view[slot=placeholder]') !== null).toBe(true)
  })

  test('a button with its own content keeps it, and gets no default label', async () => {
    const item = add('<tool-bar-item slot="confirmation-action"><button type="button"><label-view title="Save"></label-view></button></tool-bar-item>')

    await page.getByText('Save').query()
    await new Promise((resolve) => setTimeout(resolve, 100))

    expect(item.querySelector('label-view[slot=placeholder]')).toBeNull()
    expect(item.querySelector('label-view')?.getAttribute('title')).toBe('Save')
  })

  test('other slots get no default label', async () => {
    const item = add('<tool-bar-item slot="top-bar-trailing"><button type="button"></button></tool-bar-item>')

    await new Promise((resolve) => setTimeout(resolve, 100))

    expect(item.querySelector('label-view[slot=placeholder]')).toBeNull()
  })

  test('a button added later also gets the default label', async () => {
    const item = add('<tool-bar-item slot="confirmation-action"></tool-bar-item>')
    await new Promise((resolve) => setTimeout(resolve, 50))

    item.append(Object.assign(document.createElement('button'), { type: 'button' }))

    await expect.poll(() => item.querySelector('button>label-view[slot=placeholder]') !== null).toBe(true)
  })
})
