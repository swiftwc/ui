import { debug } from '../internal/utils/index.ts'

/**
 * @summary A thin line that separates content stacked one on top of the other.
 *
 * @example <v-stack padding><label-view title="Above"></label-view><h-divider></h-divider><label-view title="Below"></label-view></v-stack> — A thin line between things stacked top to bottom.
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
