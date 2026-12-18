import { CleanupRegistry } from '../internal/class/cleanup-registry.ts'
import { debug, onoff, touchGlassListeners } from '../internal/utils/index.ts'
import { DialogBase } from '../internal/polyfill/base.ts'

/**
 * @summary A container view that arranges navigation destinations in a single column.
 *
 * @example <navigation-split-view><dialog is="sidebar-view"><scroll-view navigation-inline-title="Mailboxes"><v-stack padding placement="leading fill"><list-view list-style="inset-grouped"><button type="button" tabindex="0" navigation-link><label-view title="Inbox"></label-view></button><button type="button" tabindex="0" navigation-link><label-view title="Sent"></label-view></button></list-view></v-stack></scroll-view></dialog></navigation-split-view> — The left-hand list of a split view.
 *
 * @slot — The default slot
 */
export class SidebarView extends DialogBase {
  static override polyfillDisconnectedCallback(el: HTMLDialogElement) {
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
  static #handleClick = ({ target, type }: Event) => {
    debug(`${SidebarView.name} ⚡️ ${type}`)

    if (!(target instanceof HTMLElement)) return

    if (target instanceof HTMLDialogElement && 'sidebar-view' === target.getAttribute('is')) target.close?.()
  }
}
