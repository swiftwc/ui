import { debug } from '../internal/utils/index.ts'

/**
 * @summary A container view that wraps a scroll view, marking it as a screen your app can navigate to.
 *
 * @example <template><content-view><scroll-view data-nav-path="details" navigation-inline-title="Details"><v-stack padding>More about this</v-stack></scroll-view><tool-bar><tool-bar-item slot="top-bar-leading"><button class="back" type="button" tabindex="0"><label-view system-image="caret-left"></label-view></button></tool-bar-item></tool-bar></content-view></template> — A screen that opens from a row. The toolbar holds its back button.
 *
 * @slot — The default slot
 */
export class ContentView extends HTMLElement {
  disconnectedCallback() {
    debug(`${ContentView.name} ⚡️ disconnect`)
  }

  connectedCallback() {
    debug(`${ContentView.name} ⚡️ connect`)
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'content-view': ContentView
  }
}
