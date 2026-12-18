import { CleanupRegistry } from '../internal/class/cleanup-registry.ts'
import { debug, onoff, pressedStateListeners } from '../internal/utils/index.ts'
import { FormBase } from '../internal/polyfill/base.ts'

/**
 * @summary A container view that groups controls together for entering data, like a settings screen.
 *
 * @example <navigation-stack><scroll-view navigation-inline-title="Settings"><v-stack padding placement="leading fill"><form is="form-view" form-style="inset-grouped"><section-view header="Profile"><text-field label="Name" prompt="Your name"></text-field><toggle-view label="Notifications"></toggle-view></section-view></form></v-stack></scroll-view></navigation-stack> — A settings-style form. Each field sits in a row.
 *
 * @attr {@FormStyle} form-style
 *
 * @slot — The default slot
 *
 * @attr {hidden} navigation-link-indicator-visibility — Hides accessories like right-arrow-chevron on NavigationLink buttons inside.
 *
 * @cssprop {color} --form-background-color — Background behind the whole form when no `form-style` is set.
 * @cssprop {color} --form-item-color — Text colour of the rows when no `form-style` is set.
 * @cssprop {color} --form-item-background-color — Background of each row when no `form-style` is set.
 * @cssprop {color} --insetform-background-color — Background behind the whole form with `form-style="inset"`.
 * @cssprop {color} --insetform-item-color — Text colour of the rows with `form-style="inset"`.
 * @cssprop {color} --insetform-item-background-color — Background of each row with `form-style="inset"`.
 * @cssprop {color} --insetgroupedform-background-color — Background behind the whole form with `form-style="inset-grouped"`.
 * @cssprop {color} --insetgroupedform-item-color — Text colour of the rows with `form-style="inset-grouped"`.
 * @cssprop {color} --insetgroupedform-item-background-color — Background of each row with `form-style="inset-grouped"`.
 * @cssprop {color} --sidebarform-background-color — Background behind the whole form with `form-style="sidebar"`.
 * @cssprop {color} --sidebarform-item-color — Text colour of the rows with `form-style="sidebar"`.
 * @cssprop {color} --sidebarform-item-background-color — Background of each row with `form-style="sidebar"`.
 * @cssprop {color} --form-highlighteditem-color — Text colour of the row that is selected or pressed when no `form-style` is set.
 * @cssprop {color} --form-highlighteditem-background-color — Background of the row that is selected or pressed when no `form-style` is set.
 * @cssprop {color} --insetform-highlighteditem-color — Text colour of the row that is selected or pressed with `form-style="inset"`.
 * @cssprop {color} --insetform-highlighteditem-background-color — Background of the row that is selected or pressed with `form-style="inset"`.
 * @cssprop {color} --insetform-openitem-color — Text colour of the rows inside an open group with `form-style="inset"`.
 * @cssprop {color} --insetform-openitem-background-color — Background of the rows inside an open group with `form-style="inset"`.
 * @cssprop {color} --insetform-opensummary-color — Text colour of the heading of an open group with `form-style="inset"`.
 * @cssprop {color} --insetform-opensummary-background-color — Background of the heading of an open group with `form-style="inset"`.
 * @cssprop {color} --insetgroupedform-highlighteditem-color — Text colour of the row that is selected or pressed with `form-style="inset-grouped"`.
 * @cssprop {color} --insetgroupedform-highlighteditem-background-color — Background of the row that is selected or pressed with `form-style="inset-grouped"`.
 * @cssprop {color} --insetgroupedform-openitem-color — Text colour of the rows inside an open group with `form-style="inset-grouped"`.
 * @cssprop {color} --insetgroupedform-openitem-background-color — Background of the rows inside an open group with `form-style="inset-grouped"`.
 * @cssprop {color} --insetgroupedform-opensummary-color — Text colour of the heading of an open group with `form-style="inset-grouped"`.
 * @cssprop {color} --insetgroupedform-opensummary-background-color — Background of the heading of an open group with `form-style="inset-grouped"`.
 * @cssprop {color} --sidebarform-highlighteditem-color — Text colour of the row that is selected or pressed with `form-style="sidebar"`.
 * @cssprop {color} --sidebarform-highlighteditem-background-color — Background of the row that is selected or pressed with `form-style="sidebar"`.
 * @cssprop {color} --sidebarform-openitem-color — Text colour of the rows inside an open group with `form-style="sidebar"`.
 * @cssprop {color} --sidebarform-openitem-background-color — Background of the rows inside an open group with `form-style="sidebar"`.
 * @cssprop {color} --sidebarform-opensummary-color — Text colour of the heading of an open group with `form-style="sidebar"`.
 * @cssprop {color} --sidebarform-opensummary-background-color — Background of the heading of an open group with `form-style="sidebar"`.
 * @cssprop {length} --insetform-padding-inline — Space at the left and right inside the form with `form-style="inset"`.
 * @cssprop {length} --insetform-padding-block — Space at the top and bottom inside the form with `form-style="inset"`.
 * @cssprop {length} --insetgroupedform-padding-inline — Space at the left and right inside the form with `form-style="inset-grouped"`.
 * @cssprop {length} --insetgroupedform-padding-block — Space at the top and bottom inside the form with `form-style="inset-grouped"`.
 * @cssprop {length} --sidebarform-padding-inline — Space at the left and right inside the form with `form-style="sidebar"`.
 * @cssprop {length} --sidebarform-padding-block — Space at the top and bottom inside the form with `form-style="sidebar"`.
 * @cssprop {length} --form-item-padding-inline-start — Space inside each row, on the inline start side.
 * @cssprop {length} --form-item-padding-inline-end — Space inside each row, on the inline end side.
 * @cssprop {length} --form-item-padding-block-start — Space inside each row, on the block start side.
 * @cssprop {length} --form-item-padding-block-end — Space inside each row, on the block end side.
 */
export class FormView extends FormBase {
  static override polyfillDisconnectedCallback(el: HTMLFormElement) {
    debug(`${FormView.name} ⚡️ disconnect`)

    // finally

    CleanupRegistry.unregister(el)
  }

  static override polyfillConnectedCallback(el: HTMLFormElement) {
    debug(`${FormView.name} ⚡️ connect`)

    if (el.closest('[is=sidebar-view],[is=tab-bar]')) {
      el.method = 'dialog'

      el.noValidate = true
    }

    CleanupRegistry.register(el, onoff(pressedStateListeners(), el).on())
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'form-view': FormView
  }
}
