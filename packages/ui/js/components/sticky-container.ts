import { CleanupRegistry } from '../internal/class/cleanup-registry.ts'
import { debug, onoff } from '../internal/utils/index.ts'

/**
 * @summary A container view that stays pinned to the top while its screen scrolls. It gets a stuck attribute while pinned.
 *
 * @example <navigation-stack><scroll-view navigation-inline-title="Cities"><sticky-container edge="navbar" padding style="order: -1"><input is="search-view" type="search" placeholder="Search" /></sticky-container><v-stack padding>Hello</v-stack></scroll-view></navigation-stack> — A search field that stays pinned under the title bar while the page scrolls.
 *
 * @attr {navbar} edge — Pins the container under the navigation bar
 * @attr {boolean} readonly stuck — Set by the component while it is pinned. Read it or style it, don't set it
 *
 * @slot — The default slot
 */
export class StickyContainer extends HTMLElement {
  disconnectedCallback() {
    debug(`${StickyContainer.name} ⚡️ disconnect`)

    CleanupRegistry.unregister(this)
  }

  connectedCallback() {
    debug(`${StickyContainer.name} ⚡️ connect`)

    CleanupRegistry.register(this, onoff('transitionrun', this.#handleTransitionrun, this).on())
  }

  #handleTransitionrun = ({ target, propertyName, pseudoElement }: TransitionEvent) => {
    if (!(target instanceof HTMLElement)) return

    if ('--stuck' !== propertyName || '::before' !== pseudoElement || !target.matches('sticky-container')) return

    const stuck = self.getComputedStyle(this, 'before').getPropertyValue('--stuck')

    this.toggleAttribute('stuck', '1' === stuck)
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sticky-container': StickyContainer
  }
}
