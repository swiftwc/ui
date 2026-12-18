import { CleanupRegistry } from '../internal/class/cleanup-registry.ts'
import { debug, ensurePlaceholder, ensurePlaceholderOnLocaleChange } from '../internal/utils/index.ts'
import { ButtonBase, type AttributeRecord } from '../internal/polyfill/base.ts'
import { Snapshot } from '../internal/snapshot/index.ts'

/**
 * @summary A control that starts an action. Styled with a standard border, adapting to the button’s surroundings.
 *
 * @example <button is="bordered-button"><label-view system-image="hand-tap" title="Tap Me"></label-view></button> — Use the `is` attribute to style a `button` as a bordered button
 *
 * @attr {@ControlSize} control-size — Sets the size for this control.
 *
 * @slot overlay
 *
 * @cssprop {length} --regular-btn-padding — Space between the label and the edge of the button.
 * @cssprop {length} --regular-btn-border-radius — How round the corners are.
 */
export class BorderedButton extends ButtonBase {
  static get observedAttributes() {
    return [
      /**
       * A value that describes the purpose of a button
       * @type {destructive|confirm|cancel|close}
       */
      'role',
      'title-key',
    ]
  }

  static override polyfillDisconnectedCallback(el: BorderedButton) {
    debug(`${BorderedButton.name} ⚡️ disconnect`)

    CleanupRegistry.unregister(el)
  }

  static override polyfillConnectedCallback(el: BorderedButton) {
    debug(`${BorderedButton.name} ⚡️ connect`)

    CleanupRegistry.register(
      el,
      ensurePlaceholderOnLocaleChange(el, () => Snapshot.config)
    )

    el.tabIndex = 0
  }

  static override polyfillAttributeChangedCallback([{ attributeName, target, oldValue }]: AttributeRecord[]) {
    debug(`${BorderedButton.name} ⚡️ attr-change [${attributeName}] ("${oldValue}" → "${(target as HTMLElement).getAttribute(attributeName ?? '')}")`)

    if (!(target instanceof HTMLButtonElement)) return

    switch (attributeName) {
      case 'title-key':
      case 'role':
        Snapshot.waitReady.then(() => {
          ensurePlaceholder(target, target.getAttribute('role'), target.getAttribute('title-key'), Snapshot.config)
        })

        break
    }
  }
}
