import { CleanupRegistry } from '../internal/class/cleanup-registry.ts'
import { debug, onoff, touchGlassListeners } from '../internal/utils/index.ts'
import { DialogBase } from '../namespace-browser/base.ts'

/**
 * @summary A container view that arranges navigation destinations in a single column.
 *
 * @slot — The default slot
 */
export class SidebarView extends DialogBase {
  constructor() {
    super()
  }

  static override polyfillDisconnectedCallback(el: HTMLDialogElement) {
    el.removeEventListener('click', SidebarView.#handleClick)

    CleanupRegistry.unregister(el)
  }

  static override polyfillConnectedCallback(el: HTMLDialogElement) {
    CleanupRegistry.register(el, onoff('click', SidebarView.#handleClick, el).on())

    CleanupRegistry.register(
      el,
      onoff(
        touchGlassListeners(
          el,
          (t) => t,
          ({ target }: PointerEvent) => {
            if (!(target instanceof HTMLElement)) return true

            if (target.matches('[is=sidebar-view]')) return false
            if (target.closest('tool-bar-item')) return false

            return true
          }
        ),
        el
      ).on()
    )

    el.autofocus = true
  }

  // Autoclose on click outside.
  static #handleClick = async ({ target, type }: Event) => {
    debug(`${SidebarView.name} ⚡️ ${type}`)

    if (!(target instanceof HTMLElement)) return

    if (target instanceof HTMLDialogElement && 'sidebar-view' === target.getAttribute('is')) target.close?.()
  }
}
