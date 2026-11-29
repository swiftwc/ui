import { debug } from '../internal/utils/index.ts'

/**
 * @summary A thin line that separates content placed side by side.
 */
export class VDivider extends HTMLElement {
  connectedCallback() {
    debug(`${VDivider.name} ⚡️ connect`)
  }

  disconnectedCallback() {
    debug(`${VDivider.name} ⚡️ disconnect`)
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    debug(`${VDivider.name} ⚡️ attr-change [${name}]`)
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'v-divider': VDivider
  }
}
