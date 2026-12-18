import { debug } from '../internal/utils/index.ts'

/**
 * @summary A view that arranges its children side by side.
 *
 * @example <h-flex-stack padding><label-view title="One"></label-view><label-view title="Two"></label-view></h-flex-stack> — Like a horizontal stack, but sized by its content.
 *
 * @attr {@Spacing} spacing — The gap between the primary axis
 *
 * @slot — The default slot
 *
 */
export class HFlexStack extends HTMLElement {
  connectedCallback() {
    debug(`${HFlexStack.name} ⚡️ connect`)
  }

  disconnectedCallback() {
    debug(`${HFlexStack.name} ⚡️ disconnect`)
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'h-flex-stack': HFlexStack
  }
}
