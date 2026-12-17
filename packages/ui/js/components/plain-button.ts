import { CleanupRegistry } from '../internal/class/cleanup-registry.ts'
import { debug } from '../internal/utils/index.ts'
import { ButtonBase } from '../internal/polyfill/base.ts'

/**
 * @summary Experimental: A control that starts an action. Styled without a border or fill, just its content. It may be removed in the future.
 *
 * @example <button is="plain-button"><label-view title="Tap Me"></label-view></button> — Use the `is` attribute to style a `button` as a plain button
 *
 * @attr {@ControlSize} control-size — Sets the size for this control.
 */
export class PlainButton extends ButtonBase {
  static override polyfillDisconnectedCallback(el: PlainButton) {
    debug(`${PlainButton.name} ⚡️ disconnect`)

    CleanupRegistry.unregister(el)
  }

  static override polyfillConnectedCallback(el: PlainButton) {
    debug(`${PlainButton.name} ⚡️ connect`)

    el.tabIndex = 0
  }
}
