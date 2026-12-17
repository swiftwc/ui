import { CleanupRegistry } from '../internal/class/cleanup-registry.ts'
import { debug, onoff, touchGlassListeners } from '../internal/utils/index.ts'
import { InputBase, type AttributeRecord } from '../internal/polyfill/base.ts'

/**
 * @summary Experimental: A pill-shaped search field. It only renders the field and does not filter anything, so your app handles the input. It may be removed in the future.
 *
 * @example <input is="search-view" placeholder="Search" /> — Use the `is` attribute to style an `input` as a search view
 */
export class SearchView extends InputBase {
  static override polyfillDisconnectedCallback(el: InputBase) {
    debug(`${SearchView.name} ⚡️ disconnect`)

    CleanupRegistry.unregister(el)
  }

  static override polyfillConnectedCallback(el: InputBase) {
    debug(`${SearchView.name} ⚡️ connect`)

    CleanupRegistry.register(
      el,
      onoff(
        touchGlassListeners(
          el,
          (t) => t,
          () => true
        ),
        el
      ).on()
    )

    el.type = 'search'
  }

  static override polyfillAttributeChangedCallback([{ attributeName, target, oldValue }]: AttributeRecord[]) {
    debug(`${SearchView.name} ⚡️ attr-change [${attributeName}] ("${oldValue}" → "${(target as HTMLElement).getAttribute(attributeName ?? '')}")`)

    if (!(target instanceof HTMLInputElement)) return

    //
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'search-view': SearchView
  }
}
