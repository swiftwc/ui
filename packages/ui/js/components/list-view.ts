import { CleanupRegistry } from '../internal/class/cleanup-registry.ts'
import { debug, onoff, pressedStateListeners } from '../internal/utils/index.ts'

/**
 * @summary A container view that arranges rows of data in a single column, optionally letting the user select one or more of them.
 *
 * @attr {@ListStyle} list-style
 * @attr {hidden} navigation-link-indicator-visibility — Hides accessories like right-arrow-chevron on NavigationLink buttons inside
 * @attr {sidebar} preferred-root-disclosure-style
 *
 * @slot — The default slot
 *
 * @cssprop {length} --list-row-gap — The gap between rows
 * @cssprop {length} --list--media-inner-padding-inline-start — The inline paddint start for each row
 */
export class ListView extends HTMLElement {
  constructor() {
    super()
  }

  disconnectedCallback() {
    debug(`${ListView.name} ⚡️ disconnect`)

    CleanupRegistry.unregister(this)
  }

  connectedCallback() {
    debug(`${ListView.name} ⚡️ connect`)

    CleanupRegistry.register(this, onoff(pressedStateListeners(), this).on())
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'list-view': ListView
  }
}
