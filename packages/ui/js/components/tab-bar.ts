import { CleanupRegistry } from '../internal/class/cleanup-registry.ts'
import { debug, onoff, touchGlassListeners } from '../internal/utils/index.ts'
import { DialogBase } from '../namespace-browser/base.ts'

/**
 * @summary A container view that groups tab-items together along the top or bottom of the screen.
 *
 * @slot — The default slot
 */
export class TabBar extends DialogBase {
  constructor() {
    super()
  }

  static override polyfillDisconnectedCallback(el: HTMLDialogElement) {
    debug(`${TabBar.name} ⚡️ disconnect`)

    el.removeEventListener('click', TabBar.#handleClick)

    CleanupRegistry.unregister(el)
  }

  static override polyfillConnectedCallback(el: HTMLDialogElement) {
    debug(`${TabBar.name} ⚡️ connect`)

    el.autofocus = true

    CleanupRegistry.register(el, onoff('click', TabBar.#handleClick, el).on())

    CleanupRegistry.register(
      el,
      onoff(
        touchGlassListeners(
          el,
          (t) => t,
          ({ target }: PointerEvent) => {
            if (!(target instanceof HTMLElement)) return true

            if (target.matches('[is=tab-bar]')) return false
            if (target.closest('tool-bar-item')) return false

            return true
          }
        ),
        el
      ).on()
    )
  }

  static #handleClick = async ({ target, type }: Event) => {
    debug(`${TabBar.name} ⚡️ ${type}`)

    if (!(target instanceof HTMLElement)) return

    if (target instanceof HTMLDialogElement && 'tab-bar' === target.getAttribute('is')) target.close?.()
  }
}
