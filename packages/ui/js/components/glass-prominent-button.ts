import { CleanupRegistry } from '../internal/class/cleanup-registry.ts'
import { debug, ensurePlaceholder, onoff, touchGlassListeners } from '../internal/utils/index.ts'
import { ButtonBase } from '../namespace-browser/base.ts'
import { Snapshot } from '../snapshot/index.ts'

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
       * @type {destructive|confirm}
       */
      'role',
      'title-key',
    ]
  }

  constructor() {
    super()
  }

  static override polyfillDisconnectedCallback(el: ButtonBase) {
    debug(`${GlassProminentButton.name} ⚡️ disconnect`)

    CleanupRegistry.unregister(el)
  }

  static override polyfillConnectedCallback(el: ButtonBase) {
    debug(`${GlassProminentButton.name} ⚡️ connect`)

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

  static override polyfillAttributeChangedCallback([{ attributeName, target, oldValue }]: Pick<MutationRecord, 'attributeName' | 'oldValue' | 'target'>[]) {
    debug(`${GlassProminentButton.name} ⚡️ attr-change [${attributeName}] ("${oldValue}" → "${(target as HTMLElement).getAttribute(attributeName ?? '')}")`)

    const node = target instanceof HTMLButtonElement
    if (!node) return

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
