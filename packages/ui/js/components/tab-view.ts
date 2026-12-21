import type { PagerevealEvent, TabBeforeDetail, TabViewAdaptableTabBarPlacementChangeEvent, TabViewAdaptableTabBarPlacementDetail, TabViewDetail } from '../events/index.ts'
import { CleanupRegistry } from '../internal/class/cleanup-registry.ts'
import { CSSStyleObserver } from '../internal/class/css-style-observer.ts'
import { NavigationPath } from '../internal/class/navigation-path.ts'
import { cssTimeToMs, debounce, debug, nextFrame, onoff, restartableTimeout, setStyle, siblings } from '../internal/utils/index.ts'
import { Snapshot } from '../internal/snapshot/index.ts'
import { type NavigationSplitView } from './navigation-split-view.ts'
import { type NavigationStack } from './navigation-stack.ts'

const TAB_BAR_PLACEMENTS = ['bottom-bar', 'ornament', 'sidebar', 'top-bar'] as const

export type TabBarPlacement = (typeof TAB_BAR_PLACEMENTS)[number]

/**
 * @summary A container view that switches between screens using tabs.
 *
 * @example <tab-view><navigation-stack id="home"><scroll-view navigation-inline-title="Home"></scroll-view></navigation-stack><navigation-stack id="search" hidden><scroll-view navigation-inline-title="Search"></scroll-view></navigation-stack><dialog is="tab-bar"><form is="form-view"><button is="tab-item" value="home"><label-view title="Home" system-image="house"></label-view></button><button is="tab-item" value="search"><label-view title="Search" system-image="magnifying-glass"></label-view></button></form></dialog></tab-view> — Two tabs. Each tab button names the tab it shows with `value`. Only the first tab starts visible.
 *
 * @attr {tab-bar-only} tab-view-style — Never turns the tab bar into a sidebar. A touch screen gets the bottom bar and a mouse or trackpad gets the bar at the top. Without it the tab bar adapts to the device, see the overview above
 *
 * @slot — The default slot
 *
 * @cssprop --adaptable-tab-bar-placement — Where the tab bar sits right now: `bottom-bar`, `ornament`, `top-bar` or `sidebar`. Read it with `getComputedStyle`; the library sets it from the screen size
 *
 * @fires tabshow — A tab is shown
 * @fires tabhide — A tab is hidden
 * @fires tab-view:toggle — A tab was switched (a tab became visible or hidden)
 * @fires tab-view:adaptable-tab-bar-placement-change — The tab bar moved, for example when a phone is turned sideways
 */
export class TabView extends HTMLElement {
  #debouncedHandler

  #cssStyleObserver?: CSSStyleObserver

  #afterTabRevealDelay = restartableTimeout()

  #cachedAdaptableTabBarPlacement?: TabBarPlacement = 'bottom-bar'

  static gatherTab(newTab: NavigationStack | NavigationSplitView) {
    const possibleParentNs = newTab?.parentElement?.closest<NavigationStack | NavigationSplitView>('navigation-stack,navigation-split-view')

    return [possibleParentNs, newTab].filter(Boolean) as (NavigationStack | NavigationSplitView)[]
  }

  constructor() {
    super()

    this.#debouncedHandler = debounce(this.#handleSelectionChange, 1)
  }

  disconnectedCallback() {
    debug(`${TabView.name} ⚡️ disconnect`)

    this.#afterTabRevealDelay.cancel()

    this.#cssStyleObserver?.disconnect()

    CleanupRegistry.unregister(this)
  }

  get tabBarPlacement() {
    return this.#cachedAdaptableTabBarPlacement
  }

  get moreTab() {
    try {
      return this.querySelector<NavigationStack>(':scope>navigation-stack:has(> navigation-stack,> navigation-split-view)')
    } catch {
      return this.querySelector<NavigationStack>(':scope>navigation-stack:has(> navigation-stack)') ?? this.querySelector<NavigationStack>(':scope>navigation-stack:has(> navigation-split-view)')
    }
  }

  connectedCallback() {
    debug(`${TabView.name} ⚡️ connect`)

    this.#cssStyleObserver = new CSSStyleObserver({
      properties: ['--adaptable-tab-bar-placement-index'],
    })

    this.#cssStyleObserver.observe(this, this.#handleStyleChange)

    Snapshot.waitReady.then(() => self.requestAnimationFrame(this.#handleStyleChange))

    CleanupRegistry.register(
      this,
      onoff(
        [
          { types: 'tabreveal tabswap', listener: this.#debouncedHandler },
          { types: 'beforetabreveal beforetabswap', listener: this.#addAnimations },
          { types: 'tab-view:adaptable-tab-bar-placement-change', listener: this.#handleAdaptableTabBarPlacementChange },
          { types: 'pagereveal', listener: this.#handleTabViewPagereveal },
          { types: 'click', listener: this.#handleSummaryClick },
        ],
        this
      ).on()
    )
  }

  #handleSummaryClick = ({ target }: Event) => {
    if (!(target instanceof HTMLElement)) return

    const summary = target.closest('summary')
    if (!summary) return

    if (0 === siblings('[aria-selected=true]', summary).length) return

    if (!summary.closest('scroll-view')?.matches('tab-view > [is=sidebar-view] > scroll-view')) return

    const form = summary.closest('[is=form-view]')
    if (!form) return

    const style = self.getComputedStyle(form)
    if ('sidebar' !== style.getPropertyValue('--list-style')) return

    this.#addAnimations(
      new CustomEvent<TabBeforeDetail>('beforetabreveal', {
        detail: { tag: '', ms: cssTimeToMs(`${this.computedStyleMap().get(`--tabbar-after-tabreveal-duration`)}`) },
        bubbles: true,
        composed: true,
      })
    )
  }

  #handleTabViewPagereveal = (evt: PagerevealEvent) => {
    debug(`${TabView.name} ⚡️ ${evt?.type}`)

    void this.#syncBodyFace()
  }

  #handleStyleChange = () => {
    debug(`${TabView.name} ⚡️ style`)

    const style = self.getComputedStyle(this)

    const placement = style.getPropertyValue('--adaptable-tab-bar-placement'), // or do it manually without any computedstyle
      newValue = (TAB_BAR_PLACEMENTS as readonly string[]).includes(placement) ? (placement as (typeof TAB_BAR_PLACEMENTS)[number]) : 'bottom-bar'

    if (newValue !== this.#cachedAdaptableTabBarPlacement) {
      const oldValue = this.#cachedAdaptableTabBarPlacement

      this.#cachedAdaptableTabBarPlacement = newValue

      this.dispatchEvent(
        new CustomEvent<TabViewAdaptableTabBarPlacementDetail>('tab-view:adaptable-tab-bar-placement-change', {
          detail: { oldValue, newValue },
          bubbles: true,
          composed: true,
        })
      )
    }
  }

  #handleAdaptableTabBarPlacementChange = ({ type, detail }: TabViewAdaptableTabBarPlacementChangeEvent) => {
    debug(`${TabView.name} ⚡️ ${type}`)

    if ('bottom-bar' !== detail.oldValue) return // button triggers should happen, ONLY when going FROM bottom-bar TO anything else

    const innerSelection = this.moreTab?.querySelector(':scope>navigation-stack:not([hidden]),:scope>navigation-split-view:not([hidden])')?.id
    if (innerSelection) {
      const btn = this.querySelector<HTMLButtonElement>(`[is="tab-item"][value="${CSS.escape(innerSelection)}"]`)

      // NOTE: simulate btn click BU WITHOUT tabroot functionality!
      if (btn) {
        const newTab = this.querySelector<NavigationStack | NavigationSplitView>(`#${btn.getAttribute('value')}`)
        if (newTab) {
          this.selectedTab = TabView.gatherTab(newTab)

          return
        }
      }
    }

    const outerSelection = this?.querySelector(':scope>navigation-stack:not([hidden]),:scope>navigation-split-view:not([hidden])')?.id

    if (outerSelection && outerSelection === this.moreTab?.id) {
      const btn = this.querySelector<HTMLButtonElement>(`[is="tab-item"]:not([value="${CSS.escape(outerSelection)}"])`)

      // NOTE: simulate btn click BU WITHOUT tabroot functionality!
      if (btn) {
        const newTab = this.querySelector<NavigationStack | NavigationSplitView>(`#${btn.getAttribute('value')}`)
        if (newTab) {
          this.selectedTab = TabView.gatherTab(newTab)

          return
        }
      }
    }
  }

  get selectedTab() {
    return [...this.querySelectorAll<NavigationStack | NavigationSplitView>('navigation-stack:not([hidden]),navigation-split-view:not([hidden])')]
  }

  set selectedTab(tabs) {
    const valid = tabs.every((el, i, arr) => !i || arr[i - 1].contains(el))

    if (0 === tabs.length) throw new Error('Element not found')

    if (!valid) throw new Error('selectedTab[] must be in order of parent>child. You provided an element that contains the previous sibling.')

    //
    const selectors = [':not(:is(:scope>{{tag}}))', ':is(:scope>{{tag}})'] // first nested ones, then root ones

    const ms = cssTimeToMs(`${this.computedStyleMap().get(`--tabbar-after-tabreveal-duration`)}`)

    for (const selector of selectors)
      for (const ns of this.querySelectorAll<HTMLElement>(
        `navigation-stack:not([hidden])${selector.replace('{{tag}}', 'navigation-stack')},navigation-split-view:not([hidden])${selector.replace('{{tag}}', 'navigation-split-view')}`
      )) {
        if (!tabs.some((tab) => !ns.contains(tab))) continue // shouldRun

        ns.dispatchEvent(new CustomEvent<TabBeforeDetail>('beforetabswap', { detail: { tag: ns.id, ms }, bubbles: true, composed: true }))

        ns.hidden = true // triggers
      }

    for (const selector of selectors.toReversed())
      for (const ns of this.querySelectorAll<HTMLElement>(
        `navigation-stack[hidden]${selector.replace('{{tag}}', 'navigation-stack')},navigation-split-view[hidden]${selector.replace('{{tag}}', 'navigation-split-view')}`
      )) {
        if (!tabs.some((tab) => ns.contains(tab))) continue // shouldRun

        ns.dispatchEvent(new CustomEvent<TabBeforeDetail>('beforetabreveal', { detail: { tag: ns.id, ms }, bubbles: true, composed: true }))

        ns.hidden = false // triggers
      }
  }

  #addAnimations = ({ detail }: CustomEvent<TabBeforeDetail>) => {
    this.setAttribute('js-aftertabreveal', '')

    this.#afterTabRevealDelay.next(() => {
      this.removeAttribute('js-aftertabreveal')
    }, detail.ms)
  }

  #handleSelectionChange = (evt: Event) => {
    this.#triggerToggleEvent(evt)
  }

  #triggerToggleEvent = (evt: Event) => {
    const eventType = 'tab-view:toggle'

    void this.#syncBodyFace()

    debug(`${TabView.name} 💡 ${eventType}`)

    this.dispatchEvent(new CustomEvent<TabViewDetail>(eventType, { detail: { selection: this.selectedTab }, bubbles: true, composed: true }))
  }

  #syncBodyFace = async () => {
    if (!(await nextFrame(this))) return

    const tab = this.selectedTab.at(-1), //event.detail.selection.at(-1), //document.querySelector(`#${}`),
      path = new NavigationPath(tab),
      sv = [path, ...path.children()]
        .filter((item) => item.component?.matches(':not(dialog)'))
        .map((item) => item.body)
        .filter(Boolean)
        .at(-1)

    if (!sv) return

    setStyle('--face', sv.style.getPropertyValue('--face'), document.body)
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'tab-view': TabView
  }
}
