import restartableTimeout from './restartable-timeout.ts'

export default function <F extends (...args: any[]) => any>(fn: F, delay = 300, immediate = false): (...args: Parameters<F>) => void {
  const { next, pending } = restartableTimeout()

  return function (this: ThisParameterType<F>, ...args: Parameters<F>) {
    const callNow = immediate && !pending()

    next(() => {
      if (!immediate) fn.apply(this, args)
    }, delay)

    if (callNow) fn.apply(this, args)
  }
}
