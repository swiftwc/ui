import { ResizeObserverSingleton } from '../internal/class/resize-observer-singleton.ts'
import { shadowRoot, template } from '../internal/decorators/index.ts'
import { $, debug } from '../internal/utils/index.ts'
import { html } from '../internal/template/index.ts'

const observers = new ResizeObserverSingleton()

/**
 * @summary A list of items placed into the toolbar or navigation bar around your content.
 *
 * @example <navigation-stack><scroll-view navigation-inline-title="Inbox"></scroll-view><tool-bar><tool-bar-item slot="top-bar-trailing"><button type="button" tabindex="0"><label-view system-image="plus"></label-view></button></tool-bar-item></tool-bar></navigation-stack> — A button at the top right of a page. The toolbar sits next to the page content, not inside it.
 * @example <navigation-stack><scroll-view navigation-inline-title="Inbox"></scroll-view><tool-bar><tool-bar-item slot="top-bar-leading"><button type="button" tabindex="0"><label-view title="Edit"></label-view></button></tool-bar-item><tool-bar-item slot="top-bar-trailing"><button type="button" tabindex="0"><label-view system-image="plus"></label-view></button></tool-bar-item></tool-bar></navigation-stack> — One button at the top left and one at the top right.
 * @example <navigation-stack><scroll-view navigation-inline-title="Inbox"></scroll-view><tool-bar><tool-bar-item slot="bottom-bar-trailing"><button type="button" tabindex="0"><label-view system-image="pencil-simple-line"></label-view></button></tool-bar-item></tool-bar></navigation-stack> — A button in the bottom bar.
 * @example <template><dialog is="sheet-view"><scroll-view navigation-inline-title="New Note"></scroll-view><tool-bar><tool-bar-item slot="cancellation-action"><button type="button" tabindex="0"></button></tool-bar-item><tool-bar-item slot="confirmation-action" title-key="OK"><button type="button" tabindex="0"></button></tool-bar-item></tool-bar></dialog></template> — Cancel and OK in a sheet. Leave the buttons empty and they get the right label and place on their own.
 *
 * @slot cancellation-action — The item represents a cancellation action for a modal interface. Places the item in the leading edge of the top bar and on the trailing edge of the bottom bar when fine modal
 * @slot primary-action — The item represents a primary action. Places the item in the trailing edge of the top bar and on the trailing edge of the bottom bar when fine modal
 * @slot confirmation-action — The item represents a confirmation action for a modal interface. Places the item in the trailing edge of the top bar and on the trailing edge of the bottom bar when fine modal
 * @slot destructive-action — The item represents a destructive action for a modal interface. Places the item in the leading edge of the top bar and on the leading edge of the bottom bar when fine modal
 * @slot top-bar-leading — Places the item in the leading edge of the top bar
 * @slot top-bar-principal — Places the item in the middle of the top bar
 * @slot top-bar-trailing — Places the item in the trailing edge of the top bar
 * @slot bottom-bar-leading — Places the item in the leading edge of the bottom bar
 * @slot bottom-bar-principal — Places the item in the middle of the bottom bar
 * @slot bottom-bar-trailing — Places the item in the trailing edge of the bottom bar
 */
export class ToolBar extends HTMLElement {
  @template() static get template() {
    // <!--exportparts="toolbar-leading-stack,toolbar-principal-stack,toolbar-trailing-stack"-->
    return $(
      html`<div part="root top-bar">
          <div part="root toolbar-leading-stack">
            <slot name="cancellation-action"></slot>
            <slot name="destructive-action"></slot>
            <slot name="top-bar-leading"></slot>
          </div>
          <div part="root toolbar-principal-stack">
            <slot name="top-bar-principal"></slot>
          </div>
          <div part="root toolbar-trailing-stack">
            <slot name="top-bar-trailing"></slot>
            <slot name="primary-action"></slot>
            <slot name="confirmation-action"></slot>
          </div>
        </div>
        <div part="root bottom-bar">
          <div part="root toolbar-leading-stack">
            <slot name="bottom-bar-leading"></slot>
          </div>
          <div part="root toolbar-principal-stack">
            <slot name="bottom-bar-principal"></slot>
          </div>
          <div part="root toolbar-trailing-stack">
            <slot name="bottom-bar-trailing"></slot>
          </div>
        </div>`
    )
  }

  @shadowRoot({ template: true }) readonly #shadowRoot: ShadowRoot = undefined!

  get #scrollView() {
    return this.parentElement?.querySelector<HTMLElement>(':scope>scroll-view') ?? undefined
  }

  connectedCallback() {
    debug(`${ToolBar.name} ⚡️ connect`)

    for (const el of this.#stacks) observers.observe(el, this.#onResize)
  }

  disconnectedCallback() {
    debug(`${ToolBar.name} ⚡️ disconnect`)

    for (const el of this.#stacks) observers.unobserve(el)
  }

  get #stacks() {
    return this.#shadowRoot.querySelectorAll('[part*="toolbar-leading-stack"],[part*="toolbar-trailing-stack"]')
  }

  readonly #onResize = (entry: ResizeObserverEntry) => this.#measureStacks(entry)

  #measureStacks(entry: ResizeObserverEntry) {
    debug(`${ToolBar.name} ⚡️ measure`)

    if (this.closest('[hidden]')) return

    const leading = 'toolbar-leading-stack',
      trailing = 'toolbar-trailing-stack'

    const parentMap = {
      'top-bar': 'navbar',
      'bottom-bar': 'toolbar', //'bottombar',
    } as const

    const {
      contentRect: { width },
      target,
    } = entry

    const parentPart = target.parentElement?.part.contains('top-bar') ? 'top-bar' : target.parentElement?.part.contains('bottom-bar') ? 'bottom-bar' : null
    if (!parentPart) return

    const side = target.part.contains(leading) ? 'inline-start' : target.part.contains(trailing) ? 'inline-end' : null
    if (!side) return

    const prop = `--${parentMap[parentPart]}-padding-${side}`

    this.#scrollView?.style?.setProperty(prop, `${Math.round(width)}px`)
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'tool-bar': ToolBar
  }
}
