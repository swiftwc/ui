import type { AttributeRecord } from './base.ts'

export type WebComponentCtor = typeof HTMLElement & {
  observedAttributes?: string[]
  polyfillExtends?: string
  polyfillConnectedCallback(el: HTMLElement): void
  polyfillDisconnectedCallback(el: HTMLElement): void
  polyfillAttributeChangedCallback?(entries: AttributeRecord[]): void
}
