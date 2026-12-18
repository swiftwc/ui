import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import debounce from './debounce.ts'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('debounce', () => {
  it('runs once, after the calls stop, with the last arguments', () => {
    const fn = vi.fn(),
      debounced = debounce(fn, 100)

    debounced('a')
    vi.advanceTimersByTime(50)
    debounced('b')
    vi.advanceTimersByTime(50)
    debounced('c')
    expect(fn).not.toHaveBeenCalled()

    vi.advanceTimersByTime(100)
    expect(fn).toHaveBeenCalledOnce()
    expect(fn).toHaveBeenCalledWith('c')
  })

  it('waits 300ms when no delay is given', () => {
    const fn = vi.fn()
    debounce(fn)()

    vi.advanceTimersByTime(299)
    expect(fn).not.toHaveBeenCalled()

    vi.advanceTimersByTime(1)
    expect(fn).toHaveBeenCalledOnce()
  })

  it('keeps `this`', () => {
    const seen: unknown[] = [],
      target = {
        run: debounce(function (this: unknown) {
          seen.push(this)
        }, 10),
      }

    target.run()
    vi.advanceTimersByTime(10)

    expect(seen).toEqual([target])
  })

  describe('immediate', () => {
    it('runs at the first call, and not again until the calls stop', () => {
      const fn = vi.fn(),
        debounced = debounce(fn, 100, true)

      debounced('a')
      debounced('b')
      expect(fn).toHaveBeenCalledOnce()
      expect(fn).toHaveBeenCalledWith('a')

      vi.advanceTimersByTime(100)
      expect(fn).toHaveBeenCalledOnce()

      debounced('c')
      expect(fn).toHaveBeenCalledTimes(2)
      expect(fn).toHaveBeenLastCalledWith('c')
    })
  })
})
