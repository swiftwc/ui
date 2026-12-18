import { CleanupRegistry } from '../internal/class/cleanup-registry.ts'
import { debug, onoff, pressedStateListeners } from '../internal/utils/index.ts'
import { FormBase } from '../internal/polyfill/base.ts'

/**
 * @summary A container view that groups controls together for entering data, like a settings screen.
 *
 * @example <navigation-stack><scroll-view navigation-inline-title="Settings"><v-stack padding placement="leading fill"><form is="form-view" form-style="inset-grouped"><section-view header="Profile"><text-field label="Name" prompt="Your name"></text-field><toggle-view label="Notifications"></toggle-view></section-view></form></v-stack></scroll-view></navigation-stack> — A settings-style form. Each field sits in a row.
 *
 * @attr {@FormStyle} form-style
 *
 * @slot — The default slot
 *
 * @attr {hidden} navigation-link-indicator-visibility — Hides accessories like right-arrow-chevron on NavigationLink buttons inside.
 */
export class FormView extends FormBase {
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
