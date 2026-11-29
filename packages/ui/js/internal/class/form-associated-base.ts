import { debug, kebabCase } from '../../internal/utils/index.ts'
import { internals } from '../decorators/index.ts'
import { CleanupRegistry } from './cleanup-registry.ts'

export abstract class FormAssociatedBase extends HTMLElement {
  abstract setValidity(flags?: ValidityStateFlags, message?: string, anchor?: HTMLElement): void

  static get formAssociated() {
    return true
  }

  @internals() readonly #internals: ElementInternals = undefined!

  disconnectedCallback() {
    debug(`${FormAssociatedBase.name} ⚡️ disconnect`)

    CleanupRegistry.unregister(this)
  }

  connectedCallback() {
    debug(`${FormAssociatedBase.name} ⚡️ connect`)
  }

  get type() {
    return this.localName
  }
  get form() {
    return this.#internals.form
  }

  get validity() {
    return this.#internals.validity
  }
  get validationMessage() {
    return this.#internals.validationMessage
  }
  get willValidate() {
    return this.#internals.willValidate
  }

  checkValidity = () => {
    return this.#internals.checkValidity()
  }
  reportValidity = () => {
    return this.#internals.reportValidity()
  }

  shake = async (times = 3, distance = 8, duration = 400) => {
    const frames = [{ transform: 'translateX(0)' }]

    for (let i = 0; i < times; i++) frames.push({ transform: `translateX(-${distance}px)` }, { transform: `translateX(${distance}px)` })

    frames.push({ transform: 'translateX(0)' })

    try {
      await this.animate(frames, { duration, easing: 'ease-in-out' }).finished
    } catch {
      //
    }
  }

  /**
   * Resolves the message for the failing validity flags, in order of preference:
   * 1. the label of an `<option value="flag-name">` or `<option value="flag-name:message">` assigned to `slot`
   * 2. the given `message`
   * 3. the first failing flag name, e.g. "value-missing"
   */
  protected validityMessage(flags: ValidityStateFlags = {}, message: string | undefined, slot: HTMLSlotElement | null): string | undefined {
    const failing = Object.entries(flags)
        .filter(([, on]) => true === on)
        .map(([key]) => kebabCase(key)),
      options = slot?.assignedElements({ flatten: true }).filter((el) => el instanceof HTMLOptionElement) ?? []

    for (const key of failing) {
      const option = options.find(({ value }) => value === key || value === `${key}:${message}`)

      if (option) return option.label
    }

    return message || failing.at(0)
  }
}
