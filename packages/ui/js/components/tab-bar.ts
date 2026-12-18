import { CleanupRegistry } from '../internal/class/cleanup-registry.ts'
import { debug, onoff, touchGlassListeners } from '../internal/utils/index.ts'
import { DialogBase } from '../internal/polyfill/base.ts'

/**
 * @summary A container view that groups tab-items together along the top or bottom of the screen.
 *
 * @example <tab-view><navigation-stack id="home"><scroll-view navigation-inline-title="Home"></scroll-view></navigation-stack><dialog is="tab-bar"><form is="form-view"><button is="tab-item" value="home"><label-view title="Home" system-image="house"></label-view></button></form></dialog></tab-view> — The bar of tab buttons. It sits last inside the tab view and shows at the bottom of a phone or the top of a tablet.
 *
 * @slot — The default slot
 */
export class TabBar extends DialogBase {
  static override polyfillDisconnectedCallback(el: HTMLDialogElement) {
    debug(`${TabBar.name} ⚡️ disconnect`)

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

  static #handleClick = ({ target, type }: Event) => {
    debug(`${TabBar.name} ⚡️ ${type}`)

    if (!(target instanceof HTMLElement)) return

    if (target instanceof HTMLDialogElement && 'tab-bar' === target.getAttribute('is')) target.close?.()
  }
}
