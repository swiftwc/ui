const internalsMap = new WeakMap<HTMLElement, ElementInternals>() // module-private

/**
 * Assigns the element's `ElementInternals` (from `attachInternals()`) to the decorated field.
 *
 * @example
 * @internals() readonly #internals: ElementInternals = undefined!
 *
 * Declare the field as `= undefined!`: the decorator replaces that initial value, and `undefined!` only satisfies strict mode.
 * (`#field!: T` would read better, but Babel's decorator transform in the Vite/Vitest setup rejects it.)
 */
export default function () {
  return function <T extends HTMLElement>(_: undefined, _ctx: ClassFieldDecoratorContext<T, ElementInternals>) {
    return function (this: T): ElementInternals {
      return internalsMap.getOrInsertComputed(this, () => this.attachInternals())
    }
  }
}
