import { CleanupRegistry } from '../internal/class/cleanup-registry.ts'
import { CSSStyleObserver } from '../internal/class/css-style-observer.ts'
import { MutationObserverSet } from '../internal/class/mutation-observer-set.ts'
import { shadowRoot, template } from '../internal/decorators/index.ts'
import { $, debug, onoff, pressedStateListeners } from '../internal/utils/index.ts'
import { html, queryMorph } from '../internal/template/index.ts'
import { Snapshot } from '../internal/snapshot/index.ts'
import type { LabelView } from './label-view.ts'

/**
 * @summary A container view that arranges data in rows and columns, optionally letting the user select one or more of them.
 *
 * @example <navigation-stack><scroll-view navigation-inline-title="People"><v-stack padding placement="leading fill"><table-view table-style="inset" preferred-compact-template="title:trailing:subtitle"><button is="table-column" type="button" tabindex="0" slot="column"><label-view><span>First name</span></label-view></button><button is="table-column" type="button" tabindex="0" slot="column"><label-view><span>Last name</span></label-view></button><button is="table-column" type="button" tabindex="0" slot="column"><label-view><span>Email</span></label-view></button><button is="table-row" type="button" tabindex="0"><label-view><span>Ada</span></label-view><label-view><span>Lovelace</span></label-view><label-view><span>ada@example.com</span></label-view></button><button is="table-row" type="button" tabindex="0"><label-view><span>Alan</span></label-view><label-view><span>Turing</span></label-view><label-view><span>alan@example.com</span></label-view></button></table-view></v-stack></scroll-view></navigation-stack> — Rows and columns. On a phone it turns into a list.
 *
 * @attr {@TableStyle} table-style
 * @attr {title:trailing:subtitle|trailing:title:subtitle|title:subtitle:trailing|title:trailing|*} preferred-compact-template — Sets the template areas when the table is in compact mode
 *
 * @slot — The default slot
 * @slot header-leading
 * @slot header-principal
 * @slot header-trailing
 * @slot column
 * @slot footer-leading
 * @slot footer-principal
 * @slot footer-trailing
 *
 * @cssprop {color} --list-background-color — Background behind the whole table. A table uses the list hooks, so `--insetgroupedlist-background-color` and the other list-style versions work too.
 * @cssprop {color} --list-item-color — Text colour of the rows.
 * @cssprop {color} --list-item-background-color — Background of each row.
 */
export class TableView extends HTMLElement {
  #styleObserver?: CSSStyleObserver

  #compactToolbarItem?: Element

  @template() static get template() {
    return $(
      html`<div part="root table-container">
        <div part="root table-header-stack">
          <div part="root table-header-leading-stack">
            <slot name="header-leading"></slot>
          </div>
          <div part="root table-header-principal-stack">
            <slot name="header-principal"></slot>
          </div>
          <div part="root table-header-trailing-stack">
            <slot name="header-trailing"></slot>
          </div>
        </div>
        <div part="root table-column-stack">
          <slot name="column"></slot>
        </div>
        <slot><p>empty</p></slot>
        <div part="root table-footer-stack">
          <div part="root table-footer-leading-stack">
            <slot name="footer-leading"></slot>
          </div>
          <div part="root table-footer-principal-stack">
            <slot name="footer-principal"></slot>
          </div>
          <div part="root table-footer-trailing-stack">
            <slot name="footer-trailing"></slot>
          </div>
        </div>
      </div>`
    )
  }

  @shadowRoot({ template: true }) readonly #shadowRoot: ShadowRoot = undefined!

  constructor() {
    super()

    this.#shadowRoot.querySelector<HTMLSlotElement>(`slot[name="column"]`)?.addEventListener('slotchange', this.#handleColumnSlotchange)
  }

  disconnectedCallback() {
    debug(`${TableView.name} ⚡️ disconnect`)

    CleanupRegistry.unregister(this)

    this.#styleObserver?.disconnect()

    this.#observers.unobserveAll()

    this.#compactToolbarItem?.remove()
    this.#compactToolbarItem = undefined
  }

  connectedCallback() {
    debug(`${TableView.name} ⚡️ connect`)

    CleanupRegistry.register(this, onoff(pressedStateListeners(), this).on())

    this.#observers.syncObservations(this.#shadowRoot.querySelector<HTMLSlotElement>('slot[name="column"]')?.assignedElements() ?? [])
    this.#renderColumns([])

    this.#styleObserver = new CSSStyleObserver({
      properties: ['--adaptable-table-style-index'],
    })
    const target = this.#shadowRoot.querySelector('[part*=table-container]') ?? undefined
    if (!target) return
    this.#styleObserver.observe(target, this.#handleStyleChange)

    Snapshot.waitReady.then(() => self.requestAnimationFrame(this.#handleStyleChange))
  }

  #handleColumnSlotchange = ({ type, target: slot }: Event) => {
    debug(`${TableView.name} ⚡️ ${type}`)

    if (!(slot instanceof HTMLSlotElement)) return

    this.#observers.syncObservations(slot.assignedElements())

    this.#renderColumns([])
  }

  #renderColumns = (entries: MutationRecord[]) => {
    debug(`${TableView.name} ⚡️ mutation`)

    if (!this.#compactToolbarItem) {
      this.#compactToolbarItem = $(html`<menu-view tabindex="0" slot="header-trailing"></menu-view>`, '>1')

      CleanupRegistry.unregister(this, 'compact_toolbar')
      CleanupRegistry.register(this, onoff('click', this.#handleMenuClick, this.#compactToolbarItem).on(), 'compact_toolbar')
    }

    this.#compactToolbarItem.innerHTML = `<label-view slot="label" system-image="dots-three"></label-view>`

    for (const node of this.#shadowRoot.querySelector<HTMLSlotElement>(`slot[name="column"]`)?.assignedElements({ flatten: true }) ?? []) {
      if (!node.matches('[is=table-column]')) continue

      const btn = $(
          html`<button type="button" tabindex="0">
            <v-stack spacing="0" alignment="leading">
              <label-view></label-view>
              <label-view font="callout" foreground="secondary"></label-view>
            </v-stack>
          </button>`,
          '>1'
        ),
        title = btn.querySelector<LabelView>('label-view:first-child') ?? undefined,
        subTitle = btn.querySelector<LabelView>('label-view:last-child') ?? undefined

      queryMorph(':not([slot])', html`<span>${node.textContent.trim()}</span>`, title, { removeIf: !node.textContent.trim() })
      queryMorph(':not([slot])', html`<span>${node.ariaSort ?? ''}</span>`, subTitle, { removeIf: !(node.ariaSort ?? '') })

      this.#compactToolbarItem.appendChild(btn)
    }
  }

  #observers = new MutationObserverSet(this.#renderColumns)

  #handleStyleChange = () => {
    debug(`${TableView.name} ⚡️ style`)

    const target = this.#shadowRoot.querySelector('[part*=table-container]') ?? undefined
    if (!target) return

    const style = self.getComputedStyle(target)

    const adaptableTableStyle = style.getPropertyValue('--adaptable-table-style') || 'compact'

    switch (adaptableTableStyle) {
      case 'expanded':
        if (this.#compactToolbarItem?.isConnected) this.#compactToolbarItem?.remove()

        break
      default:
        if (!this.#compactToolbarItem) break

        if (
          !this.#shadowRoot
            .querySelector<HTMLSlotElement>(`slot[name="column"]`)
            ?.assignedElements()
            .filter((el) => el.matches(':is(button[is=table-column])')).length
        )
          break

        if (!this.#compactToolbarItem?.isConnected) this.insertAdjacentElement('beforeend', this.#compactToolbarItem)

        break
    }
  }

  #handleMenuClick = ({ target }: Event) => {
    if (!(target instanceof HTMLElement)) return

    const btn = target.closest('button')
    if (!btn) return

    const siblings = [...(btn.parentNode?.querySelectorAll(':scope>button') ?? [])],
      index = siblings.indexOf(btn)

    this.querySelector<HTMLElement>(`:scope>[slot=column]:nth-of-type(${index + 1})`)?.click()
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'table-view': TableView
  }
}
