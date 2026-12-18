import { debug } from '../internal/utils/index.ts'

/**
 * @summary A view that fills the detail screen of a navigation split view until the user picks something.
 *
 * @example <navigation-split-view><dialog is="sidebar-view"><scroll-view navigation-inline-title="Mailboxes"></scroll-view></dialog><detail-placeholder></detail-placeholder></navigation-split-view> — Shows "nothing selected" on the big right-hand area until the user picks something.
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
