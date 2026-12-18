import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import restartableTimeout from './restartable-timeout.ts'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('restartableTimeout', () => {
  it('runs the function after the delay, and is pending until then', () => {
    const { next, pending } = restartableTimeout(),
      fn = vi.fn()

    next(fn, 100)
    expect(pending()).toBe(true)

    vi.advanceTimersByTime(99)
    expect(fn).not.toHaveBeenCalled()

    vi.advanceTimersByTime(1)
    expect(fn).toHaveBeenCalledOnce()
    expect(pending()).toBe(false)
  })

  it('restarts when called again, so only the last function runs', () => {
    const { next } = restartableTimeout(),
      first = vi.fn(),
      second = vi.fn()

    next(first, 100)
    vi.advanceTimersByTime(60)
    next(second, 100)
    vi.advanceTimersByTime(60)
    expect(second).not.toHaveBeenCalled()

    vi.advanceTimersByTime(40)
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledOnce()
  })

  it('cancels', () => {
    const { next, cancel, pending } = restartableTimeout(),
      fn = vi.fn()

    next(fn, 100)
    cancel()
    vi.advanceTimersByTime(200)

    expect(fn).not.toHaveBeenCalled()
    expect(pending()).toBe(false)
  })

  it('can cancel when nothing is waiting', () => {
    expect(() => restartableTimeout().cancel()).not.toThrow()
  })
})
