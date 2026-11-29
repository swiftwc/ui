import { CleanupRegistry } from '../internal/class/cleanup-registry.ts'
import { ResizeObserverSingleton } from '../internal/class/resize-observer-singleton.ts'
import { debounce, debug, onoff } from '../internal/utils/index.ts'

const observers = new ResizeObserverSingleton()

/**
 * @summary A control that shows or hides the sidebar view.
 *
 * @slot — The default slot
 */
export class SidebarToggle extends HTMLElement {
  constructor() {
    super()
  }

  disconnectedCallback() {
    debug(`${SidebarToggle.name} ⚡️ disconnect`)

    observers.unobserve(this)

    CleanupRegistry.unregister(this)
  }

  connectedCallback() {
    debug(`${SidebarToggle.name} ⚡️ connect`)

    CleanupRegistry.register(this, onoff('click', this.#handleClick, this).on())

    const entry = {
      target: this,
    }

    observers.observe(this, debounce(SidebarToggle.#handleMeasure, 100, true))

    // @ts-expect-error
    SidebarToggle.#handleMeasure([entry])
  }

  private static query(target?: HTMLElement) {
    const container = target?.closest('navigation-split-view,tab-view'),
      sideBar = container?.querySelector<HTMLDialogElement>(':scope>[is=sidebar-view]')

    return { container, sideBar }
  }

  // This triggers on show/hide of any of sidebar-toggle elements
  static #handleMeasure(entry?: ResizeObserverEntry) {
    debug(`${SidebarToggle.name} ⚡️ measure`)

    const { target } = entry ?? {}
    if (!(target instanceof HTMLElement)) return

    // set/remove css var/prop to parent based on shown/hidden
    const tv = target.parentElement

    self.requestAnimationFrame(() => {
      const inlineSize = target.offsetWidth ?? 0

      if (0 < inlineSize) tv?.style?.setProperty?.('--sidebar-toggle-padding-inline-start', `${inlineSize}px`)
      else tv?.style?.removeProperty?.('--sidebar-toggle-padding-inline-start')
    })

    // auto close IF open
    const { container, sideBar } = SidebarToggle.query(target)

    if (!sideBar?.open) return

    self.requestAnimationFrame(() => {
      switch (container?.tagName) {
        case 'NAVIGATION-SPLIT-VIEW':
          if (0 < target.offsetWidth && 0 < target.offsetHeight) return

          break
        case 'TAB-VIEW':
          // scan all toggles for anyone that is visible, sign that sidebar should stay open
          if (
            [
              ...container.querySelectorAll<HTMLElement>(
                ':scope > sidebar-toggle,:scope > [is=tab-bar] > sidebar-toggle' //,:scope > [is='sidebar-view'] > tool-bar > sidebar-toggle" ?? FIXME: removed this bc/ inside sidebar!
              ),
            ].some(({ offsetWidth, offsetHeight }) => 0 < offsetWidth && 0 < offsetHeight)
          )
            return

          break
      }

      sideBar?.close?.()
    })
  }

  #handleClick({ target, type }: Event) {
    debug(`${SidebarToggle.name} ⚡️ ${type}`)

    if (!(target instanceof HTMLElement)) return

    if (!target?.closest('button')) return

    const { sideBar } = SidebarToggle.query(target)

    if (!sideBar?.open) sideBar?.showModal()
    else sideBar.close()
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'sidebar-toggle': SidebarToggle
  }
}
