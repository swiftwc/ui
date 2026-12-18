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
 * @cssprop {color} --list-background-color — Background behind the whole list when no `list-style` is set.
 * @cssprop {color} --list-item-color — Text colour of the rows when no `list-style` is set.
 * @cssprop {color} --list-item-background-color — Background of each row when no `list-style` is set.
 * @cssprop {color} --insetlist-background-color — Background behind the whole list with `list-style="inset"`.
 * @cssprop {color} --insetlist-item-color — Text colour of the rows with `list-style="inset"`.
 * @cssprop {color} --insetlist-item-background-color — Background of each row with `list-style="inset"`.
 * @cssprop {color} --insetgroupedlist-background-color — Background behind the whole list with `list-style="inset-grouped"`.
 * @cssprop {color} --insetgroupedlist-item-color — Text colour of the rows with `list-style="inset-grouped"`.
 * @cssprop {color} --insetgroupedlist-item-background-color — Background of each row with `list-style="inset-grouped"`.
 * @cssprop {color} --sidebarlist-background-color — Background behind the whole list with `list-style="sidebar"`.
 * @cssprop {color} --sidebarlist-item-color — Text colour of the rows with `list-style="sidebar"`.
 * @cssprop {color} --sidebarlist-item-background-color — Background of each row with `list-style="sidebar"`.
 * @cssprop {color} --list-highlighteditem-color — Text colour of the row that is selected or pressed when no `list-style` is set.
 * @cssprop {color} --list-highlighteditem-background-color — Background of the row that is selected or pressed when no `list-style` is set.
 * @cssprop {color} --list-openitem-color — Text colour of the rows inside an open group when no `list-style` is set.
 * @cssprop {color} --list-openitem-background-color — Background of the rows inside an open group when no `list-style` is set.
 * @cssprop {color} --list-opensummary-color — Text colour of the heading of an open group when no `list-style` is set.
 * @cssprop {color} --list-opensummary-background-color — Background of the heading of an open group when no `list-style` is set.
 * @cssprop {color} --insetlist-highlighteditem-color — Text colour of the row that is selected or pressed with `list-style="inset"`.
 * @cssprop {color} --insetlist-highlighteditem-background-color — Background of the row that is selected or pressed with `list-style="inset"`.
 * @cssprop {color} --insetlist-openitem-color — Text colour of the rows inside an open group with `list-style="inset"`.
 * @cssprop {color} --insetlist-openitem-background-color — Background of the rows inside an open group with `list-style="inset"`.
 * @cssprop {color} --insetlist-opensummary-color — Text colour of the heading of an open group with `list-style="inset"`.
 * @cssprop {color} --insetlist-opensummary-background-color — Background of the heading of an open group with `list-style="inset"`.
 * @cssprop {color} --insetgroupedlist-highlighteditem-color — Text colour of the row that is selected or pressed with `list-style="inset-grouped"`.
 * @cssprop {color} --insetgroupedlist-highlighteditem-background-color — Background of the row that is selected or pressed with `list-style="inset-grouped"`.
 * @cssprop {color} --insetgroupedlist-openitem-color — Text colour of the rows inside an open group with `list-style="inset-grouped"`.
 * @cssprop {color} --insetgroupedlist-openitem-background-color — Background of the rows inside an open group with `list-style="inset-grouped"`.
 * @cssprop {color} --insetgroupedlist-opensummary-color — Text colour of the heading of an open group with `list-style="inset-grouped"`.
 * @cssprop {color} --insetgroupedlist-opensummary-background-color — Background of the heading of an open group with `list-style="inset-grouped"`.
 * @cssprop {color} --sidebarlist-highlighteditem-color — Text colour of the row that is selected or pressed with `list-style="sidebar"`.
 * @cssprop {color} --sidebarlist-highlighteditem-background-color — Background of the row that is selected or pressed with `list-style="sidebar"`.
 * @cssprop {color} --sidebarlist-openitem-color — Text colour of the rows inside an open group with `list-style="sidebar"`.
 * @cssprop {color} --sidebarlist-openitem-background-color — Background of the rows inside an open group with `list-style="sidebar"`.
 * @cssprop {color} --sidebarlist-opensummary-color — Text colour of the heading of an open group with `list-style="sidebar"`.
 * @cssprop {color} --sidebarlist-opensummary-background-color — Background of the heading of an open group with `list-style="sidebar"`.
 * @cssprop {length} --insetlist-padding-inline — Space at the left and right inside the list with `list-style="inset"`.
 * @cssprop {length} --insetlist-padding-block — Space at the top and bottom inside the list with `list-style="inset"`.
 * @cssprop {length} --insetgroupedlist-padding-inline — Space at the left and right inside the list with `list-style="inset-grouped"`.
 * @cssprop {length} --insetgroupedlist-padding-block — Space at the top and bottom inside the list with `list-style="inset-grouped"`.
 * @cssprop {length} --sidebarlist-padding-inline — Space at the left and right inside the list with `list-style="sidebar"`.
 * @cssprop {length} --sidebarlist-padding-block — Space at the top and bottom inside the list with `list-style="sidebar"`.
 * @cssprop {length} --list-item-padding-inline-start — Space inside each row, on the inline start side.
 * @cssprop {length} --list-item-padding-inline-end — Space inside each row, on the inline end side.
 * @cssprop {length} --list-item-padding-block-start — Space inside each row, on the block start side.
 * @cssprop {length} --list-item-padding-block-end — Space inside each row, on the block end side.
 * @cssprop {color} --primary — The accent colour (set on `:root`). Group headings and other accent text in lists follow it.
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
