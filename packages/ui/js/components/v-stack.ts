import { debug } from '../internal/utils/index.ts'

/**
 * @summary A view that arranges its children one on top of the other.
 *
 * @example <v-stack padding>Hello</v-stack> — Things stacked from top to bottom, centred.
 * @example <v-stack padding spacing="20" placement="leading fill"><label-view title="One"></label-view><label-view title="Two"></label-view></v-stack> — Wider gaps, and rows that start at the left and stretch the full width.
 * @example <v-stack padding readable><p>A long paragraph of text that stays easy to read on a wide screen.</p></v-stack> — A column of text that stops getting wider on large screens.
 *
 * @attr {@ReadableLength} readable — Shortcut for `placement="leading fill" frame:alignment="center" frame:width="infinity" frame:max-width="{length}"`
 * @attr {leading|"leading fill"|center|trailing|fill|space-between} distribution — The distribution of cols
 *
 * @attr {@Template} template — The main-axis grid template
 *
 * @attr {@Spacing} spacing — The gap between the primary axis
 *
 * @attr {@InlineAlignment} alignment — The cross-axis alignment
 * @attr {@BlockAlignment} distribution — The main-axis alignment
 * @attr {@BlockPlacement} placement — The main-axis alignment
 *
 * @slot — The default slot
 *
 */
export class VStack extends HTMLElement {
  connectedCallback() {
    debug(`${VStack.name} ⚡️ connect`)
  }

  disconnectedCallback() {
    debug(`${VStack.name} ⚡️ disconnect`)
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'v-stack': VStack
  }
}
