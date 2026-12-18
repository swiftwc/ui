import { CleanupRegistry } from '../internal/class/cleanup-registry.ts'
import { adaptiveSlot } from '../internal/decorators/index.ts'
import { debug } from '../internal/utils/index.ts'

/**
 * @summary A container view that groups items together in the toolbar or navigation bar.
 *
 * @example <navigation-stack><scroll-view navigation-inline-title="Inbox"></scroll-view><tool-bar><tool-bar-item-group slot="top-bar-trailing"><tool-bar-item><button type="button" tabindex="0"><label-view system-image="folder-plus"></label-view></button></tool-bar-item><tool-bar-item><button type="button" tabindex="0"><label-view system-image="share"></label-view></button></tool-bar-item></tool-bar-item-group></tool-bar></navigation-stack> — Two buttons grouped together at the top right. Put the slot on the group, not on the items inside it.
 * @example <navigation-stack><scroll-view navigation-inline-title="Inbox"></scroll-view><tool-bar><tool-bar-item-group slot="top-bar-trailing"><tool-bar-item><button type="button" tabindex="0"><label-view system-image="plus"></label-view></button></tool-bar-item><tool-bar-item><menu-view><label-view slot="label" system-image="dots-three"></label-view><button type="button" tabindex="0"><label-view title="Sort by Name"></label-view></button><button type="button" tabindex="0"><label-view title="Sort by Date"></label-view></button></menu-view></tool-bar-item></tool-bar-item-group></tool-bar></navigation-stack> — A button next to a menu.
 *
 * @slot — The default slot
 */
@adaptiveSlot()
export class ToolBarItemGroup extends HTMLElement {
  connectedCallback() {
    debug(`${ToolBarItemGroup.name} ⚡️ connect`)
  }

  disconnectedCallback() {
    debug(`${ToolBarItemGroup.name} ⚡️ disconnect`)

    CleanupRegistry.unregister(this)
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'tool-bar-item-group': ToolBarItemGroup
  }
}
