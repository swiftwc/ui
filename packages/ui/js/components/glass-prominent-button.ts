import { CleanupRegistry } from '../internal/class/cleanup-registry.ts'
import { debug, ensurePlaceholder, ensurePlaceholderOnLocaleChange, onoff, touchGlassListeners } from '../internal/utils/index.ts'
import { ButtonBase, type AttributeRecord } from '../internal/polyfill/base.ts'
import { Snapshot } from '../internal/snapshot/index.ts'

/**
 * @summary A control that starts an action. Styled with a prominent glass border, adapting to the button’s surroundings.
 *
 * @example <button is="glass-prominent-button"><label-view system-image="hand-tap" title="Tap Me"></label-view></button> — Use the `is` attribute to style a `button` as a prominent glass button
 *
 * @attr {@ControlSize} control-size — Sets the size for this control.
 *
 * @slot overlay
 *
 */
export class GlassProminentButton extends ButtonBase {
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

  static override polyfillDisconnectedCallback(el: ButtonBase) {
    debug(`${GlassProminentButton.name} ⚡️ disconnect`)

    CleanupRegistry.unregister(el)
  }

  static override polyfillConnectedCallback(el: ButtonBase) {
    debug(`${GlassProminentButton.name} ⚡️ connect`)

    CleanupRegistry.register(
      el,
      ensurePlaceholderOnLocaleChange(el, () => Snapshot.config)
    )

    CleanupRegistry.register(
      el,
      onoff(
        touchGlassListeners(
          el,
          (t) => t,
          () => true
        ),
        el
      ).on()
    )

    el.tabIndex = 0
  }

  static override polyfillAttributeChangedCallback([{ attributeName, target, oldValue }]: AttributeRecord[]) {
    debug(`${GlassProminentButton.name} ⚡️ attr-change [${attributeName}] ("${oldValue}" → "${(target as HTMLElement).getAttribute(attributeName ?? '')}")`)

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
