import { beforeEach, describe, expect, test } from 'vitest'
import '../client/index.ts'

beforeEach(() => document.body.replaceChildren())

describe('prop', () => {
  test('asks its scroll-view for the large title bar', () => {
    document.body.insertAdjacentHTML('beforeend', '<scroll-view><navigation-large-title></navigation-large-title></scroll-view>')

    expect(document.querySelector('scroll-view')?.getAttribute('navigation-bar-title-display-mode')).toBe('large')
  })

  test('keeps a display mode the scroll-view already has', () => {
    document.body.insertAdjacentHTML('beforeend', '<scroll-view navigation-bar-title-display-mode="inline"><navigation-large-title></navigation-large-title></scroll-view>')

    expect(document.querySelector('scroll-view')?.getAttribute('navigation-bar-title-display-mode')).toBe('inline')
  })

  test('does nothing outside a scroll-view', () => {
    document.body.insertAdjacentHTML('beforeend', '<div><navigation-large-title></navigation-large-title></div>')

    expect(document.querySelector('div')?.hasAttribute('navigation-bar-title-display-mode')).toBe(false)
  })
})
