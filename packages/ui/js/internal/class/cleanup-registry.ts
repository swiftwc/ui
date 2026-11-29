export class CleanupRegistry {
  static #cleanups = new WeakMap<Element, Map<string | symbol, Set<() => void>>>()

  static #DEFAULT = Symbol('__default__')

  static register(target: Element, heldValue: () => void, unregisterToken: string | symbol = this.#DEFAULT) {
    this.#cleanups
      .getOrInsertComputed(target, () => new Map())
      .getOrInsertComputed(unregisterToken, () => new Set())
      .add(heldValue)
  }

  /**
   * Runs and forgets the cleanups of `target`: all of them, one token's group, or every group matching a `'prefix*'` wildcard.
   * Every cleanup runs even if another throws; the errors are thrown together afterwards as one AggregateError.
   */
  static unregister(target: Element, token?: string | symbol) {
    const tokens = this.#cleanups.get(target)
    if (!tokens) return

    const keys =
      undefined === token
        ? [...tokens.keys()]
        : 'string' === typeof token && token.endsWith('*')
          ? [...tokens.keys()].filter((key) => 'string' === typeof key && key.startsWith(token.slice(0, -1)))
          : [token]

    const errors: unknown[] = []

    for (const key of keys) {
      const fns = tokens.get(key) ?? []

      tokens.delete(key) // forget first, so a cleanup can never run twice

      for (const fn of fns)
        try {
          fn()
        } catch (error) {
          errors.push(error)
        }
    }

    if (0 === tokens.size) this.#cleanups.delete(target)

    if (0 < errors.length) throw new AggregateError(errors, `${errors.length} cleanup(s) failed`)
  }
}
