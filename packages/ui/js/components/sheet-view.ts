import { CleanupRegistry } from '../internal/class/cleanup-registry.ts'
import { debug, onoff } from '../internal/utils/index.ts'
import { DialogBase, type AttributeRecord } from '../internal/polyfill/base.ts'

/**
 * @summary A dialog that slides up over the current screen.
 *
 * @example <template><dialog is="sheet-view"><scroll-view data-nav-path="new-note" navigation-inline-title="New Note"><v-stack padding>Write something</v-stack></scroll-view><tool-bar><tool-bar-item slot="cancellation-action"><button type="button" tabindex="0"></button></tool-bar-item><tool-bar-item slot="confirmation-action" title-key="OK"><button type="button" tabindex="0"></button></tool-bar-item></tool-bar></dialog></template> — A sheet that slides up over the screen. Keep it in a template and open it from a button with `data-nav-destination="new-note"`. Give it its own close button: it cannot be dismissed by tapping outside.
 *
 * @slot — The default slot
 */
export class SheetView extends DialogBase {
  static override polyfillDisconnectedCallback(el: SheetView) {
    debug(`${SheetView.name} ⚡️ disconnect`)

    CleanupRegistry.unregister(el)
  }

  static override polyfillConnectedCallback(el: SheetView) {
    debug(`${SheetView.name} ⚡️ connect`)

    CleanupRegistry.register(
      el,
      onoff(
        [
          { types: 'cancel', listener: this.#handleCancel },
          { types: 'keydown', listener: SheetView.#handleKeydown },
        ],
        el
      ).on()
    )

    el.autofocus = true
  }

  static override polyfillAttributeChangedCallback([{ attributeName, target, oldValue }]: AttributeRecord[]) {
    debug(`${SheetView.name} ⚡️ attr-change [${attributeName}] ("${oldValue}" → "${(target as HTMLElement).getAttribute(attributeName ?? '')}")`)
  }

  static #handleKeydown = (evt: KeyboardEvent) => {
    debug(`${SheetView.name} ⚡️ ${evt?.type} (${evt.key})`)

    if ('Escape' !== evt.key) return

    evt.preventDefault()
    evt.stopImmediatePropagation()
    evt.stopPropagation()
  }

  static #handleCancel = (evt: Event) => {
    debug(`${SheetView.name} ⚡️ ${evt?.type} (${evt.cancelable})`)

    if (!evt.cancelable) return

    evt.preventDefault()
  }
}
