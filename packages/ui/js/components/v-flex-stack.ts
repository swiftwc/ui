import { debug } from '../internal/utils/index.ts'

/**
 * @summary A view that arranges its children one on top of the other.
 *
 * @example <v-flex-stack padding><label-view title="One"></label-view><label-view title="Two"></label-view></v-flex-stack> — Like a vertical stack, but sized by its content.
 *
 * @attr {@Template} template — The main-axis grid template
 *
 * @slot — The default slot
 *
 */
export class VFlexStack extends HTMLElement {
  connectedCallback() {
    debug(`${VFlexStack.name} ⚡️ connect`)
  }

  disconnectedCallback() {
    debug(`${VFlexStack.name} ⚡️ disconnect`)
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'v-flex-stack': VFlexStack
  }
}
