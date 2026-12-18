import { CleanupRegistry } from '../internal/class/cleanup-registry.ts'
import { $, debug, onoff } from '../internal/utils/index.ts'
import { html } from '../internal/template/index.ts'

/**
 * @summary A tooltip that shows an unobtrusive helpful message on pointer:fine screens. Use it by adding a `help` attribute to any element.
 *
 * @example <button is="bordered-button" type="button" help="Add a new item"><label-view title="Add"></label-view></button> — Add `help` to any element. Mouse users see the hint when they hover over it.
 */
export class FineTooltip extends HTMLElement {
  #handleTriggerRemovalMutation = (mutations: MutationRecord[]) => {
    if (this.#queryTrigger?.isConnected) return

    this?.remove()
  }

  #handleTriggerAttrMutation = (mutations: MutationRecord[]) => {
    for (const { target, attributeName } of mutations) if (target instanceof HTMLElement && attributeName) this.#render(target.getAttribute(attributeName))
  }

  #handleMeasure = ([{ target, borderBoxSize }]: ResizeObserverEntry[]) => {
    debug(`${FineTooltip.name} ⚡️ measure`)

    if (target.hasAttribute('closing')) return

    if (!(target instanceof HTMLElement)) return

    const { top } = target.getBoundingClientRect()

    const vpHeight = self.visualViewport?.height ?? 0,
      blockSize = borderBoxSize.at(0)?.blockSize ?? 0

    if (top > vpHeight - blockSize - 50) {
      target.style.setProperty('position-area', 'top center')
      target.style.setProperty('transform-origin', 'bottom')
    }
  }

  #mutationObserver = new MutationObserver(this.#handleTriggerAttrMutation)
  #mutationObserver2 = new MutationObserver(this.#handleTriggerRemovalMutation)

  #resizeObserver = new ResizeObserver(this.#handleMeasure)

  get #queryTrigger() {
    const positionAnchor = (
      this.style as CSSStyleDeclaration & {
        positionAnchor: string
      }
    ).positionAnchor

    if (!positionAnchor.startsWith('--help-')) return

    const trigger = document.querySelector<HTMLElement>(`[style*="${CSS.escape(positionAnchor)}"][help]`)

    return trigger ?? undefined
  }

  #render = (str: string | null) => {
    const label = this.querySelector(':scope>label-view') ?? this.appendChild($(html`<label-view></label-view>`, '>1'))

    if (str) label.setAttribute('title', str)
    else label.removeAttribute('title')
  }

  connectedCallback() {
    debug(`${FineTooltip.name} ⚡️ connect`)

    this.removeAttribute('closing')

    this.popover = 'manual'

    this.inert = true

    CleanupRegistry.register(this, onoff('toggle', this.#handleToggle, this).on())

    CleanupRegistry.register(this, onoff('beforetoggle', this.#handleBeforetoggle, this).on())

    this.showPopover()
  }

  disconnectedCallback() {
    debug(`${FineTooltip.name} ⚡️ disconnect`)

    this.#resizeObserver.unobserve(this)

    this.#mutationObserver?.disconnect()
    this.#mutationObserver2?.disconnect()

    this.#queryTrigger?.style.removeProperty('anchor-name')

    CleanupRegistry.unregister(this)
  }

  #handleToggle = ({ newState }: ToggleEvent) => {
    if ('closed' !== newState) return

    this.remove()
  }

  #handleBeforetoggle = (evt: ToggleEvent) => {
    if ('open' !== evt.newState) return

    const trigger = this.#queryTrigger

    if (!trigger) {
      evt.preventDefault()

      this.remove()

      return
    } else {
      this.#render(trigger.getAttribute('help'))

      this.#mutationObserver.observe(trigger, {
        attributes: true,
        attributeFilter: ['help'],
      })
      this.#mutationObserver2.observe(document.body, {
        childList: true,
        subtree: true,
      })

      this.#resizeObserver.observe(this)
    }

    this.toggleAttribute('open', 'open' === evt.newState)
  }

  override hidePopover(): void {
    if (this.hasAttribute('closing')) return

    this.setAttribute('closing', '')

    Promise.allSettled(this.getAnimations().map(({ finished }) => finished)).then(() => {
      if (!this.hasAttribute('closing')) return

      this?.remove()
    })
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'fine-tooltip': FineTooltip
  }
}
