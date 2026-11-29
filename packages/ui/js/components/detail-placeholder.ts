import { debug } from '../internal/utils/index.ts'

/**
 * @summary A view that fills the detail screen of a navigation split view until the user picks something.
 *
 * @slot — The default slot
 */
export class DetailPlaceholder extends HTMLElement {
  connectedCallback() {
    debug(`${DetailPlaceholder.name} ⚡️ connect`)
  }

  disconnectedCallback() {
    debug(`${DetailPlaceholder.name} ⚡️ disconnect`)
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    debug(`${DetailPlaceholder.name} ⚡️ attr-change [${name}]`)
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'detail-placeholder': DetailPlaceholder
  }
}
