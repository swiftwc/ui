import { shadowRoot, template } from '../internal/decorators/index.ts'
import { $, debug } from '../internal/utils/index.ts'
import { html, queryMorph } from '../internal/template/index.ts'

/**
 * @summary A container view that groups related content together.
 *
 * @example <navigation-stack><scroll-view navigation-inline-title="Settings"><v-stack padding placement="leading fill"><list-view list-style="inset-grouped"><section-view header="Account" footer="Changes apply right away."><button type="button" tabindex="0" navigation-link><label-view title="Profile"></label-view></button></section-view></list-view></v-stack></scroll-view></navigation-stack> — A group of rows with a heading above and a note below.
 *
 * @slot — The default slot
 * @slot header
 * @slot footer
 */
export class SectionView extends HTMLElement {
  static get observedAttributes() {
    return ['header', 'footer']
  }

  @template() static get template() {
    return $(
      html`<div part="root section-main-stack">
          <slot></slot>
        </div>
        <div part="root section-header-stack">
          <slot name="header"></slot>
        </div>
        <div part="root section-footer-stack">
          <slot name="footer"></slot>
        </div>`
    )
  }

  @shadowRoot({ template: true }) readonly #shadowRoot: ShadowRoot = undefined!

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    debug(`${SectionView.name} ⚡️ attr-change [${name}] ("${oldValue}" → "${newValue}")`)

    switch (name) {
      case 'header':
        queryMorph(
          '[slot=header]',
          html`<header slot="header">
            <label-view line-limit="1" truncation-mode="tail" font="callout">
              <span>${newValue}</span>
            </label-view>
          </header>`,
          this,
          { removeIf: !newValue }
        )

        break
      case 'footer':
        queryMorph(
          '[slot=footer]',
          html`<footer slot="footer">
            <label-view line-limit="1" truncation-mode="tail" font="callout">
              <span>${newValue}</span>
            </label-view>
          </footer>`,
          this,
          { removeIf: !newValue }
        )

        break
    }
  }

  disconnectedCallback() {
    debug(`${SectionView.name} ⚡️ disconnect`)

    //
  }

  connectedCallback() {
    debug(`${SectionView.name} ⚡️ connect`)

    //
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'section-view': SectionView
  }
}
