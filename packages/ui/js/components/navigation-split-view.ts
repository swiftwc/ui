import { NavigationView } from '../internal/class/navigation-view.ts'
import { debug } from '../internal/utils/index.ts'

/**
 * @summary A container view with two or three side-by-side screens, where what the user chooses in the left screen changes what appears in the next screen.
 *
 * @example <navigation-split-view><dialog is="sidebar-view"><scroll-view navigation-inline-title="Mailboxes"><v-stack padding placement="leading fill"><list-view list-style="inset-grouped"><button type="button" tabindex="0" navigation-link><label-view title="Inbox"></label-view></button><button type="button" tabindex="0" navigation-link><label-view title="Sent"></label-view></button></list-view></v-stack></scroll-view></dialog></navigation-split-view> — A list on the left and the screens it opens on the right. On a phone the list is the first screen.
 * @example <navigation-split-view preferred-compact-column="content"><dialog is="sidebar-view"><scroll-view navigation-inline-title="Mailboxes"></scroll-view></dialog><sidebar-toggle><tool-bar-item><button type="button" tabindex="0"><label-view system-image="sidebar"></label-view></button></tool-bar-item></sidebar-toggle><content-view><scroll-view navigation-inline-title="Inbox"></scroll-view></content-view></navigation-split-view> — On a medium screen the list becomes a drawer that the toggle button opens.
 * @example <navigation-split-view preferred-compact-column="detail"><dialog is="sidebar-view"><scroll-view navigation-inline-title="Places"></scroll-view></dialog><sidebar-toggle><tool-bar-item><button type="button" tabindex="0"><label-view system-image="list"></label-view></button></tool-bar-item></sidebar-toggle><content-view><scroll-view navigation-inline-title="London"></scroll-view></content-view></navigation-split-view> — One main screen with the list as a drawer on a phone, and as a fixed list from tablet size up.
 *
 * @attr {double-column} column-visibility — Only `double-column` is implemented. Without it, a split view with a sidebar shows three columns on large screens
 * @attr {content|detail} preferred-compact-column — Only `content` and `detail` are implemented. `content` turns the mid-width band into a drawer sidebar. `detail` makes the main area the first screen on small sizes, with the sidebar as a drawer opened by the `sidebar-toggle`, and acts like `column-visibility="double-column"` from the two-column width up. Don't combine it with `column-visibility="double-column"`
 *
 * @slot — The default slot
 *
 * @cssprop {length} --nav-split-view-sidebar-inline-size — Width of the sidebar (default `20rem`). Set it on the split view or on `:root`; the main area moves with it.
 * @cssprop {length} --nav-split-view-content-inline-size — Width of the middle column in a three column split view (default `25rem`).
 */
export class NavigationSplitView extends NavigationView {
  override attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    debug(`${NavigationSplitView.name} ⚡️ attr-change [${name}] ("${oldValue}" → "${newValue}")`)

    super.attributeChangedCallback(name, oldValue, newValue)
  }

  override disconnectedCallback() {
    debug(`${NavigationSplitView.name} ⚡️ disconnect`)

    super.disconnectedCallback()
  }

  override connectedCallback() {
    debug(`${NavigationSplitView.name} ⚡️ connect`)

    super.connectedCallback()
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'navigation-split-view': NavigationSplitView
  }
}
