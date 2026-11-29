import { debug } from '../internal/utils/index.ts'

/**
 * @summary A thin line that separates content stacked one on top of the other.
 */
export class HDivider extends HTMLElement {
  connectedCallback() {
    debug(`${HDivider.name} ⚡️ connect`)
  }

  disconnectedCallback() {
    debug(`${HDivider.name} ⚡️ disconnect`)
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    debug(`${HDivider.name} ⚡️ attr-change [${name}]`)
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'h-divider': HDivider
  }
}
