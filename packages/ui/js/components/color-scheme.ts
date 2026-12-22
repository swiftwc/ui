import { debug } from '../internal/utils/index.ts'

/**
 * @summary Experimental. Forces the whole app into dark or light. Put one next to `v-keyboard`.
 *
 * The CSS does the work (`scss/base/_root.scss`); the element only keeps itself out of the way.
 *
 * @attr {boolean} dark — Force the dark color scheme.
 * @attr {boolean} light — Force the light color scheme.
 */
export class ColorScheme extends HTMLElement {
  connectedCallback() {
    debug(`${ColorScheme.name} ⚡️ connect`)

    this.hidden = true

    this.inert = true
  }

  disconnectedCallback() {
    debug(`${ColorScheme.name} ⚡️ disconnect`)
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'color-scheme': ColorScheme
  }
}
