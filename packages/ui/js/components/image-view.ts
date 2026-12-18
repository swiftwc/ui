import { shadowRoot, template } from '../internal/decorators/index.ts'
import { $, debug } from '../internal/utils/index.ts'
import { html, queryMorph } from '../internal/template/index.ts'

/**
 * @summary A view that displays an image.
 *
 * @example <image-view system-name="gear-fine" foreground="blue"></image-view> — An icon from the Phosphor set, in a colour.
 *
 *
 * @slot — The default slot
 *
 */
export class ImageView extends HTMLElement {
  static get observedAttributes() {
    return ['system-name', 'system-weight']
  }

  @template() static get template() {
    return $(html`<slot></slot>`)
  }

  @shadowRoot({ template: true }) readonly #shadowRoot: ShadowRoot = undefined!

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    debug(`${ImageView.name} ⚡️ attr-change [${name}] ("${oldValue}" → "${newValue}")`)

    if (oldValue === newValue) return

    switch (name) {
      case 'system-weight': {
        this.#render(this.getAttribute('system-name'), newValue)

        break
      }
      case 'system-name': {
        this.#render(newValue, this.getAttribute('system-weight'))

        break
      }
    }
  }

  #render(icon: string | null, weight: string | null) {
    const tokens = [`ph${weight ? `-${weight}` : ''}`, `ph-${icon}`]

    queryMorph(':not([slot])', html`<i style="line-height: 1" class="${tokens.join(' ')}"></i>`, this, { removeIf: !icon })
  }

  disconnectedCallback() {
    debug(`${ImageView.name} ⚡️ disconnect`)
  }

  connectedCallback() {
    debug(`${ImageView.name} ⚡️ connect`)
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'image-view': ImageView
  }
}
