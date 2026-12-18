import { beforeEach, describe, expect, test } from 'vitest'
import '../client/index.ts'
import type { ProgressView } from './progress-view.ts'

let el: ProgressView

beforeEach(() => {
  document.body.replaceChildren()
  document.body.insertAdjacentHTML('beforeend', '<progress-view></progress-view>')
  el = document.body.lastElementChild as ProgressView
})

describe('prop', () => {
  test('is inert, so it never takes focus or clicks', () => {
    expect(el.inert).toBe(true)
  })

  test('[label] adds a label-view with the title', () => {
    el.setAttribute('label', 'Downloading')

    const label = el.querySelector(':scope>label-view:not([slot])')
    expect(label?.getAttribute('title')).toBe('Downloading')
  })

  test('[label] changes the same label-view, and removing it empties the title', () => {
    el.setAttribute('label', 'One')
    el.setAttribute('label', 'Two')
    expect(el.querySelectorAll(':scope>label-view:not([slot])')).toHaveLength(1)
    expect(el.querySelector('label-view')?.getAttribute('title')).toBe('Two')

    el.removeAttribute('label')
    expect(el.querySelector('label-view')?.hasAttribute('title')).toBe(false)
  })

  test('[current-value-label] shows the text in the current-value slot', () => {
    el.setAttribute('current-value-label', '40%')

    const value = el.querySelector('label-view[slot=current-value]')
    expect(value?.textContent).toBe('40%')
  })

  test('[current-value-label] shows nothing when it is removed', () => {
    el.setAttribute('current-value-label', '40%')
    el.removeAttribute('current-value-label')

    expect(el.querySelector('label-view[slot=current-value]')?.textContent ?? '').toBe('')
  })
})
