import { debug } from '../internal/utils/index.ts'

/**
 * @summary A view that arranges its children side by side.
 *
 * @example <h-stack padding><label-view title="One"></label-view><label-view title="Two"></label-view></h-stack> — Things side by side, centred.
 * @example <h-stack padding distribution="space-between"><label-view title="Left"></label-view><label-view title="Right"></label-view></h-stack> — One at each end.
 *
 * @attr {@Template} template — The main-axis grid template
 *
 * @attr {@Spacing} spacing — The gap between the primary axis
 *
 * @attr {@BlockAlignment} alignment — The cross-axis alignment
 * @attr {@InlineAlignment} distribution — The main-axis alignment
 * @attr {@InlinePlacement} placement — The main-axis alignment
 *
 * @slot — The default slot
 *
 */
export class HStack extends HTMLElement {
  connectedCallback() {
    debug(`${HStack.name} ⚡️ connect`)
  }

  disconnectedCallback() {
    debug(`${HStack.name} ⚡️ disconnect`)
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'h-stack': HStack
  }
}
