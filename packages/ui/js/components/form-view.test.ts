import { beforeEach, describe, expect, test } from 'vitest'
import '../client/index.ts'
import type { FormView } from './form-view.ts'

beforeEach(() => document.body.replaceChildren())

// Polled: where `is=` is unsupported (Safari) the polyfill sets the form up a moment after it is added
describe('prop', () => {
  let el: HTMLElement

  beforeEach(() => {
    // document.body.insertAdjacentHTML('beforeend', '<div></div>')
    // el = document.body.lastElementChild as HTMLElement
  })
  // afterEach(() => el.remove())

  test('[method]', async () => {
    document.body.insertAdjacentHTML('beforeend', '<dialog is="sidebar-view"><form is="form-view"></form></dialog>')

    const form = document.body.querySelector<FormView>('form')

    await expect.poll(() => form?.getAttribute('method')).toBe('dialog')
  })

  test('[novalidate]', async () => {
    document.body.insertAdjacentHTML('beforeend', '<dialog is="sidebar-view"><form is="form-view"></form></dialog>')

    const form = document.body.querySelector<FormView>('form')

    await expect.poll(() => form?.hasAttribute('novalidate')).toBe(true)
  })

  test('.method', async () => {
    document.body.insertAdjacentHTML('beforeend', '<dialog is="sidebar-view"><form is="form-view"></form></dialog>')

    const form = document.body.querySelector<FormView>('form')

    await expect.poll(() => form?.method).toBe('dialog')
  })

  test('.noValidate', async () => {
    document.body.insertAdjacentHTML('beforeend', '<dialog is="sidebar-view"><form is="form-view"></form></dialog>')

    const form = document.body.querySelector<FormView>('form')

    await expect.poll(() => form?.noValidate).toBe(true)
  })
})
