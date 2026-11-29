/**
 * Attaches a shadow root to the decorated field, optionally filled from the class's static `template`.
 *
 * @example
 * @shadowRoot({ template: true }) readonly #shadowRoot: ShadowRoot = undefined!
 *
 * Declare the field as `= undefined!`: the decorator replaces that initial value, and `undefined!` only satisfies strict mode.
 * (`#field!: T` would read better, but Babel's decorator transform in the Vite/Vitest setup rejects it.)
 */
export default function ({ mode = 'closed', template = false }: { mode?: ShadowRootMode; template?: boolean } = {}) {
  return function <T extends HTMLElement>(_value: undefined, context: ClassFieldDecoratorContext<T, ShadowRoot>) {
    if (context.static) throw new TypeError(`@shadowRoot cannot decorate static field "${String(context.name)}"`)

    return function (this: T): ShadowRoot {
      const root = this.attachShadow({ mode })

      if (template) {
        const tpl = (this.constructor as unknown as { template?: DocumentFragment }).template

        if (!tpl) throw new TypeError(`${this.constructor.name}: @shadowRoot({ template: true }) needs a static template getter`)

        root.append(document.importNode(tpl, true))
      }

      return root
    }
  }
}
