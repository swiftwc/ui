import { microtaskOnConnected } from '../internal/decorators/index.ts'
import { debug } from '../internal/utils/index.ts'
import { html, queryMorph } from '../internal/template/index.ts'
import type { ScrollView } from './scroll-view.ts'

/**
 * @summary A container view.
 *
 * @example <navigation-stack><scroll-view><navigation-title value="Settings" subtitle="Your account"></navigation-title><v-stack padding>Hello</v-stack></scroll-view></navigation-stack> — A big title with a smaller line below, which also becomes the title in the bar.
 *
 * @attr {boolean} padding
 */
@microtaskOnConnected<NavigationTitle>((el) => {
  const sibling = el.closest<ScrollView>('scroll-view'),
    value = el.getAttribute('value'),
    subtitle = el.getAttribute('subtitle')

  if (null === value) sibling?.removeAttribute('navigation-inline-title')
  else sibling?.setAttribute('navigation-inline-title', value)

  if (null === subtitle) sibling?.removeAttribute('navigation-inline-subtitle')
  else sibling?.setAttribute('navigation-inline-subtitle', subtitle)
})
export class NavigationTitle extends HTMLElement {
  static get observedAttributes() {
    return ['value', 'subtitle', 'system-image', 'system-image-weight']
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    debug(`${NavigationTitle.name} ⚡️ attr-change [${name}] ("${oldValue}" → "${newValue}")`)

    this.#render(this.getAttribute('value'), this.getAttribute('subtitle'), this.getAttribute('system-image'), this.getAttribute('system-image-weight'))
  }

  disconnectedCallback() {
    debug(`${NavigationTitle.name} ⚡️ disconnect`)
  }

  connectedCallback() {
    debug(`${NavigationTitle.name} ⚡️ connect`)
  }

  #render = (title: string | null, subtitle: string | null, systemImage: string | null, systemImageWeight: string | null) => {
    queryMorph(
      ':not([slot])',
      html`
        <navigation-large-title>
          <v-stack alignment="fill">
            ${systemImage ? html`<image-view system-name="${systemImage}" system-weight="${systemImageWeight}" foreground="blue"></image-view>` : null}
            <v-stack spacing="0" alignment="fill">
              ${
                title
                  ? html`<label-view line-limit="1" truncation-mode="tail" font="headline">
                      <span>${title}</span>
                    </label-view>`
                  : null
              }
              ${
                subtitle
                  ? html`<label-view line-limit="1" truncation-mode="tail" foreground="secondary" font="callout">
                      <span>${subtitle}</span>
                    </label-view>`
                  : null
              }
            </v-stack>
          </v-stack>
        </navigation-large-title>
      `,
      this
    )
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'navigation-title': NavigationTitle
  }
}
