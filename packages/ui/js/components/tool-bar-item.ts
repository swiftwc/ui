import { CleanupRegistry } from '../internal/class/cleanup-registry.ts'
import { adaptiveSlot } from '../internal/decorators/index.ts'
import { debug, ensurePlaceholder, onoff, touchGlassListeners } from '../internal/utils/index.ts'
import { Snapshot } from '../internal/snapshot/index.ts'
import { I18n } from '../i18n/index.ts'

/**
 * @summary A view placed in the toolbar or navigation bar.
 *
 * @example <navigation-stack><scroll-view navigation-inline-title="Inbox"></scroll-view><tool-bar><tool-bar-item slot="top-bar-trailing"><button type="button" tabindex="0"><label-view system-image="share"></label-view></button></tool-bar-item></tool-bar></navigation-stack> — An icon button. A toolbar item always goes inside a toolbar, and the slot says where it sits.
 * @example <navigation-stack><scroll-view navigation-inline-title="Inbox"></scroll-view><tool-bar><tool-bar-item slot="top-bar-leading"><button type="button" tabindex="0"><label-view title="Edit"></label-view></button></tool-bar-item></tool-bar></navigation-stack> — A button with a word instead of an icon.
 *
 * @slot — The default slot
 *
 * @cssprop {color} --liquid-glass-bg-lch — Colour of every glass surface in light mode (buttons, bars, picker fields), as three `oklch` numbers. The default is `1 0 0` (white).
 * @cssprop {percentage} --liquid-glass-bg-alpha — How see-through the light glass is (default `74.9%`).
 * @cssprop {color} --liquid-glass-bg-lch-dark — The same colour for dark mode (default `0.3171 0 0`).
 * @cssprop {percentage} --liquid-glass-bg-alpha-dark — The same see-through amount for dark mode (default `50.2%`).
 * @cssprop {string} --liquid-glass-backdrop-filter — The blur behind glass (default `saturate(180%) blur(16px)`).
 */
@adaptiveSlot((el) => !el.closest('tool-bar-item-group'))
export class ToolBarItem extends HTMLElement {
  static get observedAttributes() {
    return ['slot', 'data-previous-slot', 'title-key']
  }

  #mutationObserver?: MutationObserver

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    debug(`${ToolBarItem.name} ⚡️ attr-change [${name}] ("${oldValue}" → "${newValue}")`)

    switch (name) {
      case 'slot':
      case 'data-previous-slot':
      case 'title-key': {
        this.#mutationObserver?.disconnect()

        const role = this.getAttribute('data-previous-slot') ?? this.getAttribute('slot') ?? '',
          tKey = this.getAttribute('title-key')

        if (['confirmation-action', 'cancellation-action'].includes(role))
          Snapshot.waitReady.then(() => {
            ensurePlaceholder(this.querySelector<HTMLElement>(':scope>button:not(:has(> :not([slot])))'), role, tKey, Snapshot.config)

            this.#mutationObserver = new MutationObserver((mutations: MutationRecord[]) => {
              for (const { target } of mutations)
                if (target instanceof HTMLElement) ensurePlaceholder(this.querySelector<HTMLElement>(':scope>button:not(:has(> :not([slot])))'), role, tKey, Snapshot.config)
            })

            this.#mutationObserver.observe(this, {
              childList: true,
            })
          })

        break
      }
    }
  }

  disconnectedCallback() {
    debug(`${ToolBarItem.name} ⚡️ disconnect`)

    this.#mutationObserver?.disconnect()

    CleanupRegistry.unregister(this)
  }

  connectedCallback() {
    debug(`${ToolBarItem.name} ⚡️ connect`)

    CleanupRegistry.register(
      this,
      onoff(
        'localechange',
        () => {
          const role = this.getAttribute('data-previous-slot') ?? this.getAttribute('slot') ?? ''

          if (['confirmation-action', 'cancellation-action'].includes(role))
            ensurePlaceholder(this.querySelector<HTMLElement>(':scope>button:not(:has(> :not([slot])))'), role, this.getAttribute('title-key'), Snapshot.config)
        },
        I18n.on
      ).on()
    )

    CleanupRegistry.register(
      this,
      onoff(
        touchGlassListeners(
          this,
          (t) => t.closest('tool-bar-item-group') ?? t,
          ({ target }: Event) => {
            if (!(target instanceof HTMLElement)) return true

            if (target.closest('menu-view[open]')) return false

            return true
          }
        ),
        this
      ).on()
    )
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'tool-bar-item': ToolBarItem
  }
}
