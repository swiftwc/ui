import { NavigationView } from '../internal/class/navigation-view.ts'
import { debug } from '../internal/utils/index.ts'

/**
 * @summary A container view that shows a main screen and lets the user open other screens on top of it.
 *
 * @example <navigation-stack><scroll-view navigation-inline-title="Home"><v-stack padding>Hello</v-stack></scroll-view></navigation-stack> — The main screen of an app. Screens that open from it slide in on top.
 * @example <navigation-stack><scroll-view navigation-inline-title="Home"><v-stack padding placement="leading fill"><list-view list-style="inset-grouped"><button type="button" tabindex="0" navigation-link data-nav-destination="details"><label-view title="Open details"></label-view></button></list-view></v-stack></scroll-view></navigation-stack> — A list row that opens another screen. The screen it opens is a content-view kept in a template.
 *
 * @slot — The default slot
 */
export class NavigationStack extends NavigationView {
  override attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    debug(`${NavigationStack.name} ⚡️ attr-change [${name}] ("${oldValue}" → "${newValue}")`)

    super.attributeChangedCallback(name, oldValue, newValue)

    switch (name) {
      case 'hidden':
        break
    }
  }

  override disconnectedCallback() {
    debug(`${NavigationStack.name} ⚡️ disconnect`)

    super.disconnectedCallback()
  }

  override connectedCallback() {
    debug(`${NavigationStack.name} ⚡️ connect`)

    super.connectedCallback()
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'navigation-stack': NavigationStack
  }
}
