import type { TabDetail, TabViewAdaptableTabBarPlacementChangeEvent, TabViewAdaptableTabBarPlacementDetail } from '../events/index.ts'
import { CleanupRegistry } from '../internal/class/cleanup-registry.ts'
import { debug, onoff, safeMatchMedia } from '../internal/utils/index.ts'
import { ButtonBase } from '../internal/polyfill/base.ts'
import { type NavigationSplitView } from './navigation-split-view.ts'
import { type NavigationStack } from './navigation-stack.ts'
import { TabView } from './tab-view.ts'

/**
 * @summary A control that switches the tab view to this tab.
 *
 * @example <tab-view><navigation-stack id="home"><scroll-view navigation-inline-title="Home"></scroll-view></navigation-stack><dialog is="tab-bar"><form is="form-view"><button is="tab-item" value="home"><label-view title="Home" system-image="house"></label-view></button></form></dialog></tab-view> — A tab button. Its `value` is the `id` of the tab it opens.
 *
 * @slot — The default slot
 */
export class TabItem extends ButtonBase {
  static override polyfillDisconnectedCallback(btn: HTMLButtonElement) {
    debug(`${TabItem.name} ⚡️ disconnect`)

    CleanupRegistry.unregister(btn)
  }

  static override polyfillConnectedCallback(btn: TabItem) {
    debug(`${TabItem.name} ⚡️ connect`)

    Object.assign(btn, {
      tabIndex: 0,

      ariaSelected: 'false',
    })

    CleanupRegistry.register(btn, onoff('click', TabItem.#handleClick, btn).on())

    const handler1 = TabItem.#handleTabRevealOrSwap.bind(null, btn),
      handler2 = TabItem.#handleTabMoreStackAllowance.bind(null, btn),
      tv = btn.closest<TabView>('tab-view') ?? undefined

    CleanupRegistry.register(btn, onoff('tabreveal tabswap', handler1, tv).on())

    CleanupRegistry.register(btn, onoff('tab-view:adaptable-tab-bar-placement-change', handler2, tv).on())

    // NOTE: Make sure before invoking props of TAB-VIEW
    self.customElements.whenDefined('tab-view').then(() => {
      if (!btn.isConnected) return

      if (tv?.selectedTab?.map(({ id }) => id)?.includes(btn.value)) this.#handleTabRevealOrSwap(btn, new CustomEvent<TabDetail>('tabreveal', { detail: { tag: btn.value } }))

      if (tv?.moreTab) this.#handleTabMoreStackAllowance(btn, new CustomEvent<TabViewAdaptableTabBarPlacementDetail>('tab-view:adaptable-tab-bar-placement-change'))
    })
  }

  static #handleTabMoreStackAllowance = (btn: HTMLButtonElement, evt: TabViewAdaptableTabBarPlacementChangeEvent) => {
    debug(`${TabItem.name} ⚡️ ${evt?.type}`)

    const tv = btn.closest<TabView>('tab-view')
    if (!tv) return

    if (tv.moreTab?.id !== btn.value) return

    btn.hidden = 'bottom-bar' !== tv.tabBarPlacement
  }

  static #handleTabRevealOrSwap = (btn: HTMLButtonElement, evt: CustomEvent<TabDetail>) => {
    debug(`${TabItem.name} ⚡️ ${evt?.type}`)

    const tv = btn?.closest<TabView>('tab-view')
    if (!tv) return

    const isSelected = tv.selectedTab.map(({ id }) => id).includes(btn.value) //'tabreveal' === evt?.type

    if (`${isSelected}` !== btn.ariaSelected) btn.ariaSelected = `${isSelected}`

    if (!isSelected) return

    setTimeout(() => {
      if (btn.ariaSelected !== 'true' || !btn.isConnected) return

      btn.scrollIntoView({
        behavior: safeMatchMedia('(prefers-reduced-motion: no-preference)').matches ? 'smooth' : 'instant',
        block: 'nearest',
        inline: 'nearest',
      })
    }, 100)
  }

  static #handleClick = ({ type, currentTarget: btn }: Event) => {
    debug(`${TabItem.name} ⚡️ ${type}`)

    if (!(btn instanceof HTMLElement)) return

    const tv = btn.closest<TabView>('tab-view')
    if (!tv) throw new Error('TabView not found')

    const newTab = tv?.querySelector<NavigationStack | NavigationSplitView>(`#${btn.getAttribute('value')}`)
    if (!newTab) return

    const tabs = TabView.gatherTab(newTab)

    // SECTION: before submitting new tabs, check for tabroot

    // iphone cases:
    // current -> new
    // ns1 -> ns1 tabroot💡ns1       1 1 ===                            ===
    // more -> more tabroot💡more    1 1 ===                            ===
    // ns1 -> more tabroot💡more     1 1 !==                            ->
    // more,settings -> more tabroot💡more  2 1 !==                     ↖

    // more,settings -> ns1          2 1 !==                            <-
    // ns1 -> more tabroot💡more     1 1 !==                            ->

    // ipad cases:
    // ns1 -> ns1 tabroot💡ns1                            1 1 ===       ===
    // more,settings -> more,settings tabroot💡settings   2 2 ===       ===

    // more,settings -> more,ns3  2 2 !==                               <->
    // more,ns3 -> more,settings  2 2 !==                               <->
    // ns1 -> more,settings       1 2 !==                               ↘

    const seed1 = tv.selectedTab.map((item) => item.id).join(','),
      seed2 = tabs.map((item) => item.id).join(',')

    const dir =
      tv.selectedTab.length < tabs.length
        ? '↘'
        : tv.selectedTab.length > tabs.length
          ? tv.selectedTab.at(0) === tabs.at(0)
            ? '↖'
            : '<-'
          : seed1 === seed2
            ? '==='
            : tv.moreTab === tabs.at(-1)
              ? '->'
              : '<->'

    if (['===', '↖'].includes(dir)) {
      for (const tab of tabs.toReversed())
        if (tv.selectedTab.includes(tab)) {
          const eventType = 'tabroot'
          debug(`${TabItem.name} 💡 ${eventType}`)

          tab?.dispatchEvent(new CustomEvent(eventType, { bubbles: true, composed: true }))

          return // skip rest no selection!
        }
    } else if ('->' === dir) {
      const eventType = 'tabroot'
      debug(`${TabItem.name} 💡 ${eventType}`)

      tabs.at(0)?.dispatchEvent(new CustomEvent(eventType, { bubbles: true, composed: true }))
    }

    // SECTION: finally, submit new tabs

    tv.selectedTab = tabs
  }
}
