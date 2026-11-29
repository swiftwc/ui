import { debug } from '../internal/utils/index.ts'

/**
 * @summary A view that displays read-only text. Add prose for long-form content like articles, with spaced paragraphs and headings.
 *
 * @slot — The default slot
 */
export class TextView extends HTMLElement {
  connectedCallback() {
    debug(`${TextView.name} ⚡️ connect`)
  }

  disconnectedCallback() {
    debug(`${TextView.name} ⚡️ disconnect`)
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    debug(`${TextView.name} ⚡️ attr-change [${name}]`)

    //
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'text-view': TextView
  }
}
