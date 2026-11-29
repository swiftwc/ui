import { CleanupRegistry } from '../internal/class/cleanup-registry.ts'
import { debug } from '../internal/utils/index.ts'
import { ButtonBase } from '../namespace-browser/base.ts'

export class PlainButton extends ButtonBase {
  constructor() {
    super()
  }

  static override polyfillDisconnectedCallback(el: PlainButton) {
    debug(`${PlainButton.name} ⚡️ disconnect`)

    CleanupRegistry.unregister(el)
  }

  static override polyfillConnectedCallback(el: PlainButton) {
    debug(`${PlainButton.name} ⚡️ connect`)

    el.tabIndex = 0
  }
}
