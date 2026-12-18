import { lifecycleObserver } from '../buses/index.ts'
import type { BeforetabswapEvent, PageShowHideDetail } from '../events/index.ts'
import { CleanupRegistry } from '../internal/class/cleanup-registry.ts'
import { ResizeObserverSingleton } from '../internal/class/resize-observer-singleton.ts'
import { shadowRoot, template } from '../internal/decorators/index.ts'
import { $, debug, fadeShowHide, nextFrame, onoff, safeMatchMedia } from '../internal/utils/index.ts'
import { html, queryMorph } from '../internal/template/index.ts'
import { type TabView } from './tab-view.ts'

const observers = new ResizeObserverSingleton()

/**
 * @summary A view that scrolls its content when it doesn’t fit the screen.
 *
 * @example <navigation-stack><scroll-view navigation-inline-title="Inbox"><v-stack padding>Hello</v-stack></scroll-view></navigation-stack> — A scrolling screen with a title in the top bar.
 * @example <navigation-stack><scroll-view navigation-inline-title="Inbox" navigation-inline-subtitle="3 unread"><v-stack padding>Hello</v-stack></scroll-view></navigation-stack> — A title with a smaller line below it.
 * @example <navigation-stack><scroll-view><input is="search-view" slot="top-bar-principal" type="search" placeholder="Search" /><v-stack padding>Hello</v-stack></scroll-view></navigation-stack> — Your own content in the middle of the top bar, here a search field. Leave the title attributes off when you do this, or they replace it.
 *
 * @slot — The default slot
 * @slot top-bar-principal
 * @slot bottom-bar-principal
 */
export class ScrollView extends HTMLElement {
  static get observedAttributes() {
    return [
      /**
       * Configures the view’s title for purposes of navigation. Shorthand for `<v-stack spacing="0" alignment="fill" slot="top-bar-principal"><label-view line-limit="1" truncation-mode="tail" font="headline"><span>Navigation Title</span></label-view></v-stack>`
       */
      'navigation-title',
      'navigation-inline-title',
      'navigation-inline-subtitle',
      'navigation-icon',
      /**
       * Which title is shown: the large one or the inline one
       * @type {"large"|"inline"}
       */
      'navigation-bar-title-display-mode',
    ]
  }

  @template() static get template() {
    return $(
      html`<slot></slot>
        <div part="root scroll-view-navbar">
          <div part="root scroll-view-navbar-stack">
            <slot name="top-bar-principal"></slot>
          </div>
        </div>
        <div part="root scroll-view-toolbar">
          <div part="root scroll-view-toolbar-stack">
            <slot name="bottom-bar-principal"></slot>
          </div>
        </div>`
    )
  }

  @shadowRoot({ template: true }) readonly #shadowRoot: ShadowRoot = undefined!

  #isMidScroll?: boolean

  #lastScrollTop: number = 0

  #beforeTabSwapLastScrolltop?: number

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    debug(`${ScrollView.name} ⚡️ attr-change [${name}] ("${oldValue}" → "${newValue}")`)

    switch (name) {
      case 'navigation-inline-title':
        this.#renderNavTitle(newValue, this.getAttribute('navigation-inline-subtitle'))

        break
      case 'navigation-inline-subtitle':
        this.#renderNavTitle(this.getAttribute('navigation-inline-title'), newValue)

        break
      case 'navigation-title': {
        if (oldValue === newValue) return

        this.#renderNavTitleComponent(newValue, null, this.getAttribute('navigation-icon'))

        break
      }
      case 'navigation-bar-title-display-mode':
        if (oldValue === newValue) break

        this.#syncSibling(`${oldValue}${newValue}`)

        break
    }
  }

  disconnectedCallback() {
    debug(`${ScrollView.name} ⚡️ disconnect`)

    CleanupRegistry.unregister(this)

    observers.unobserve(this)

    nextFrame().then(() => lifecycleObserver.dispatchEvent(new CustomEvent<PageShowHideDetail>('pagehide', { detail: { page: this }, bubbles: true, composed: true })))
  }

  connectedCallback() {
    debug(`${ScrollView.name} ⚡️ connect`)

    CleanupRegistry.register(this, onoff([{ types: 'beforetabswap', listener: this.#handleTabBeforeswap }], this.closest<TabView>('tab-view') ?? undefined).on())

    CleanupRegistry.register(
      this,
      onoff(
        [
          { types: 'scroll', listener: this.#handleScroll, addOptions: { passive: true } },
          { types: 'scrollend', listener: this.#handleScrollend, addOptions: { passive: true } },
        ],
        this
      ).on()
    )

    nextFrame().then(() => lifecycleObserver.dispatchEvent(new CustomEvent<PageShowHideDetail>('pageshow', { detail: { page: this }, bubbles: true, composed: true })))

    observers.observe(this, this.#handleMeasure)
  }

  #syncSibling = (comp: string) => {
    if (!this.isConnected) return

    if (this.closest('[hidden]')) return // iREPAINT ALERT! if (0 === this.offsetHeight + this.offsetWidth) break

    if (!this.#isMidScroll) return

    const title = this.#shadowRoot.querySelector<HTMLSlotElement>(`slot[name="top-bar-principal"]`)?.assignedElements({ flatten: true })?.at(0) as HTMLElement | undefined

    fadeShowHide('largeinline' === `${comp}` ? 'show' : 'hide', title)
  }

  #handleScroll: EventListener = ({ target, type }: Event) => {
    debug(`${ScrollView.name} ⚡️ ${type}`)

    if (!this.#isMidScroll) this.#isMidScroll = true

    if (!(target instanceof HTMLElement)) return

    this.#lastScrollTop = target.scrollTop
  }

  #handleScrollend: EventListener = (evt: Event) => {
    debug(`${ScrollView.name} ⚡️ ${evt?.type}`)

    if (this.#isMidScroll) this.#isMidScroll = false
  }

  #handleMeasure = (entry: ResizeObserverEntry) => {
    debug(`${ScrollView.name} ⚡️ measure`)

    if (0 === entry.contentRect.width + entry.contentRect.height) return

    if (undefined === this.#beforeTabSwapLastScrolltop) return

    if (this.#beforeTabSwapLastScrolltop === this.#lastScrollTop) return

    entry.target.scrollTop = this.#beforeTabSwapLastScrolltop
    this.#beforeTabSwapLastScrolltop = undefined
  }

  #handleTabBeforeswap = ({ type, target }: BeforetabswapEvent) => {
    debug(`${ScrollView.name} ⚡️ ${type}`)

    if (!(target instanceof HTMLElement)) return

    if (!target.contains(this)) return

    if (this.closest('[hidden]')) return

    this.#beforeTabSwapLastScrolltop = this.scrollTop //#lastScrollTop
  }

  centerScrollToElement(child: Element) {
    // scrollTop needed to center child
    const parentRect = this.getBoundingClientRect(),
      childRect = child.getBoundingClientRect()

    // current scroll + offset of child relative to parent
    const top = this.scrollTop + childRect.top - parentRect.top - parentRect.height / 2 + childRect.height / 2

    this.scrollTo({
      top,
      behavior: safeMatchMedia('(prefers-reduced-motion: no-preference)').matches ? 'smooth' : 'instant', // optional: smooth scroll
    })
  }

  #renderNavTitle = (title: string | null, subtitle: string | null) => {
    queryMorph(
      '[slot=top-bar-principal]',
      html`<v-stack spacing="0" alignment="fill" slot="top-bar-principal">
        ${title ? html`<label-view line-limit="1" truncation-mode="tail" font="headline"><span>${title}</span></label-view>` : null}
        ${subtitle ? html`<label-view line-limit="1" truncation-mode="tail" foreground="secondary" font="callout"><span>${subtitle}</span></label-view>` : null}
      </v-stack>`,
      this
    )

    // render(
    //   html`
    //     ${title ? html`<label-view line-limit="1" truncation-mode="tail" font="headline"><span>${title}</span></label-view>` : null}
    //     ${subtitle ? html`<label-view line-limit="1" truncation-mode="tail" foreground="secondary" font="callout"><span>${subtitle}</span></label-view>` : null}
    //   `,
    //   container
    // )
  }

  #renderNavTitleComponent = (title: string | null, subtitle: string | null, icon: string | null) => {
    if (!title) return this.querySelector<HTMLElement>(':scope>v-stack>navigation-title:not([slot])')?.remove?.()

    const container = this.querySelector<HTMLElement>(':scope>v-stack') ?? this.appendChild($(html`<v-stack></v-stack>`, '>1'))

    queryMorph('navigation-title:not([slot])', html`<navigation-title value="${title}" subtitle="${subtitle}" system-image="${icon}" padding></navigation-title>`, container)
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'scroll-view': ScrollView
  }
}
