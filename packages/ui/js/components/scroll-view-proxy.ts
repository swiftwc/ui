import { debug } from '../internal/utils/index.ts'

/**
 * @summary A wrapper for {hv}-stacks
 *
 * @example <scroll-view-proxy><h-stack padding><button is="bordered-button" type="button"><label-view title="One"></label-view></button><button is="bordered-button" type="button"><label-view title="Two"></label-view></button></h-stack></scroll-view-proxy> — A row that scrolls sideways when it does not fit.
 *
 * @slot — The default slot
 */
export class ScrollViewProxy extends HTMLElement {
  disconnectedCallback() {
    debug(`${ScrollViewProxy.name} ⚡️ disconnect`)
  }

  connectedCallback() {
    debug(`${ScrollViewProxy.name} ⚡️ connect`)
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'scroll-view-proxy': ScrollViewProxy
  }
}
