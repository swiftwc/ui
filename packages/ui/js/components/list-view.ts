import { CleanupRegistry } from '../internal/class/cleanup-registry.ts'
import { debug, onoff, pressedStateListeners } from '../internal/utils/index.ts'

/**
 * @summary A container view that arranges rows of data in a single column, optionally letting the user select one or more of them.
 *
 * @example <navigation-stack><scroll-view navigation-inline-title="Settings"><v-stack padding placement="leading fill"><list-view list-style="inset-grouped"><button type="button" tabindex="0" navigation-link><label-view title="General"></label-view></button><button type="button" tabindex="0" navigation-link><label-view title="Privacy"></label-view></button></list-view></v-stack></scroll-view></navigation-stack> — A list of rows. Add `navigation-link` to a row for the arrow on the right.
 * @example <navigation-stack><scroll-view navigation-inline-title="Settings"><v-stack padding placement="leading fill"><list-view list-style="inset"><button type="button" tabindex="0"><label-view title="One"></label-view></button></list-view></v-stack></scroll-view></navigation-stack> — A list without the grey grouped background.
 * @example <navigation-stack><scroll-view navigation-inline-title="Settings"><v-stack padding placement="leading fill"><list-view list-style="inset-grouped"><section-view header="Account"><button type="button" tabindex="0" navigation-link><label-view title="Profile"></label-view></button></section-view><section-view header="Help"><button type="button" tabindex="0" navigation-link><label-view title="Support"></label-view></button></section-view></list-view></v-stack></scroll-view></navigation-stack> — Rows grouped into sections with a heading each.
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
