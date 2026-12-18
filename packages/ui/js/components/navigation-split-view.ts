import { NavigationView } from '../internal/class/navigation-view.ts'
import { debug } from '../internal/utils/index.ts'

/**
 * @summary A container view with two or three side-by-side screens, where what the user chooses in the left screen changes what appears in the next screen.
 *
 * @attr {double-column} column-visibility — Only `double-column` is implemented. Without it, a split view with a sidebar shows three columns on large screens
 * @attr {content|detail} preferred-compact-column — Only `content` and `detail` are implemented. `content` turns the mid-width band into a drawer sidebar. `detail` makes the main area the first screen on small sizes, with the sidebar as a drawer opened by the `sidebar-toggle`, and acts like `column-visibility="double-column"` from the two-column width up. Don't combine it with `column-visibility="double-column"`
 *
 * @slot — The default slot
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
