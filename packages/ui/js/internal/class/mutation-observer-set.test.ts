import { beforeEach, describe, expect, test, vi } from 'vitest'
import { MutationObserverSet } from './mutation-observer-set.ts'

beforeEach(() => document.body.replaceChildren())

const flush = () => new Promise((r) => setTimeout(r))

describe('MutationObserverSet', () => {
  test('unobserving one target keeps observing the others', async () => {
    const a = document.body.appendChild(document.createElement('div')),
      b = document.body.appendChild(document.createElement('div')),
      callback = vi.fn(),
      observers = new MutationObserverSet(callback)

    await observers.observe(a)
    await observers.observe(b)
    await observers.unobserve(a)

    a.setAttribute('value', '1')
    await flush()
    expect(callback).not.toHaveBeenCalled()

    b.setAttribute('value', '1')
    await flush()
    expect(callback).toHaveBeenCalledOnce()
  })

  test('syncObservations stops observing targets that are no longer in the source', async () => {
    const a = document.body.appendChild(document.createElement('div')),
      b = document.body.appendChild(document.createElement('div')),
      callback = vi.fn(),
      observers = new MutationObserverSet(callback)

    await observers.syncObservations([a, b])
    await observers.syncObservations([b])
    await flush()

    a.setAttribute('value', '1')
    b.setAttribute('value', '1')
    await flush()

    expect(callback).toHaveBeenCalledOnce()
  })
})
