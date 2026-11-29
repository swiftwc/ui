import { CleanupRegistry } from '../internal/class/cleanup-registry.ts'
import { debug, onoff, pressedStateListeners } from '../internal/utils/index.ts'
import { FormBase } from '../namespace-browser/base.ts'

/**
 * @summary A container view that groups controls together for entering data, like a settings screen.
 *
 * @attr {@FormStyle} form-style
 *
 * @slot — The default slot
 *
 * @attr {hidden} navigation-link-indicator-visibility — Hides accessories like right-arrow-chevron on NavigationLink buttons inside.
 */
export class FormView extends FormBase {
  constructor() {
    super()
  }

  static override polyfillDisconnectedCallback(el: HTMLFormElement) {
    debug(`${FormView.name} ⚡️ disconnect`)

    // finally

    CleanupRegistry.unregister(el)
  }

  static override polyfillConnectedCallback(el: HTMLFormElement) {
    debug(`${FormView.name} ⚡️ connect`)

    if (el.closest('[is=sidebar-view],[is=tab-bar]')) {
      el.method = 'dialog'

      el.noValidate = true
    }

    CleanupRegistry.register(el, onoff(pressedStateListeners(), el).on())
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'form-view': FormView
  }
}
