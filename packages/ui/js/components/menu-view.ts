import { CleanupRegistry } from '../internal/class/cleanup-registry.ts'
import { shadowRoot, template } from '../internal/decorators/index.ts'
import { $, debug, onoff, safeMatchMedia, touchGlassListeners } from '../internal/utils/index.ts'
import { html, queryMorph } from '../internal/template/index.ts'

/**
 * @summary A control that opens a menu of actions.
 *
 * @example <menu-view><label-view slot="label" system-image="dots-three"></label-view><button type="button" tabindex="0"><label-view title="Rename"></label-view></button><button type="button" tabindex="0"><label-view title="Delete"></label-view></button></menu-view> — A button that opens a menu of actions.
 *
 * @slot — The default slot
 * @slot label
 */
export class MenuView extends HTMLElement {
  static get observedAttributes() {
    return ['open', 'closing', 'label']
  }

  @template() static get template() {
    return $(
      html`<button type="button" part="root button menu-summary">
          <slot name="label"></slot>
        </button>
        <dialog part="root menu-dialog" autofocus inert>
          <form part="root menu-form" method="dialog" novalidate>
            <div part="root menu-scrollable">
              <slot></slot>
            </div>
          </form>
        </dialog>`
    )
  }

  @shadowRoot({ template: true }) readonly #shadowRoot: ShadowRoot = undefined!

  #dialog?: HTMLDialogElement

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    debug(`${MenuView.name} ⚡️ attr-change [${name}] ("${oldValue}" → "${newValue}")`)

    switch (name) {
      case 'open':
        if (!this.#dialog) break

        this.#dialog.inert = null === newValue

        if (null === newValue && this.#dialog.open) {
          debug(`${MenuView.name} ⚡️ will-close`)

          this.setAttribute('closing', '')

          Promise.allSettled(this.#dialog.getAnimations().map(({ finished }) => finished)).then(() => {
            if (!this.hasAttribute('closing')) return

            this.#dialog?.close()

            this.removeAttribute('closing')
          })
        }

        if ('' === newValue && !this.#dialog.open) {
          debug(`${MenuView.name} ⚡️ will-open`)

          this.removeAttribute('closing')

          const form = this.#shadowRoot.querySelector<HTMLFormElement>('form')!

          form.scrollTop = 0

          this.#dialog.showModal()
        }

        break
      case 'label':
        queryMorph('[slot=label]', html`<label-view slot="label">${newValue ? html`<span>${newValue}</span>` : null}</label-view>`, this)

        break
    }
  }

  disconnectedCallback() {
    debug(`${MenuView.name} ⚡️ disconnect`)

    const summaryPart = this.#shadowRoot.querySelector<HTMLElement>('[part*=menu-summary]'),
      dialogPart = this.#shadowRoot.querySelector<HTMLElement>('[part*=menu-dialog]')

    summaryPart?.style.removeProperty('anchor-name')
    dialogPart?.style.removeProperty('position-anchor')

    CleanupRegistry.unregister(this)
  }

  connectedCallback() {
    debug(`${MenuView.name} ⚡️ connect`)

    this.#dialog = this.#shadowRoot.querySelector<HTMLDialogElement>('dialog') ?? undefined

    const trigger = this.#shadowRoot.querySelector('button') ?? undefined

    CleanupRegistry.register(this, onoff('click', this.#handleTriggerClick, trigger).on())

    CleanupRegistry.register(
      this,
      onoff(
        [
          { types: 'click', listener: this.#handleDialogClick },
          { types: 'close', listener: this.#handleDialogClose },
          { types: 'cancel', listener: this.#handleDialogCancel },
        ],
        this.#dialog
      ).on()
    )

    CleanupRegistry.register(
      this,
      onoff(
        touchGlassListeners(
          this,
          (t) => t,
          ({ target }: PointerEvent) => {
            if (!(target instanceof HTMLElement)) return true

            if (target.matches('menu-view')) return false
            if (!target.closest('menu-view[open]')) return false

            return true
          }
        ),
        this
      ).on()
    )

    const newAnchorName = `--menu-view-${self.crypto.randomUUID()}`

    const summaryPart = this.#shadowRoot.querySelector<HTMLElement>('[part*=menu-summary]'),
      dialogPart = this.#shadowRoot.querySelector<HTMLElement>('[part*=menu-dialog]')

    summaryPart?.style.setProperty('anchor-name', newAnchorName, 'important') // override unset:all // $.prop('anchor-name', newAnchorName, summaryPart, 'important') //
    dialogPart?.style.setProperty('position-anchor', newAnchorName)
  }

  #handleDialogClick: EventListener = ({ type, target }: Event) => {
    debug(`${MenuView.name} ⚡️ ${type}`)

    if (!(target instanceof HTMLElement)) return

    if (target.matches('dialog')) return this.toggleAttribute('open', false) // click outside

    target.scrollIntoView({
      behavior: safeMatchMedia('(prefers-reduced-motion: no-preference)').matches ? 'smooth' : 'instant',
      block: 'nearest',
      inline: 'nearest',
    })

    if (!target.closest('button')) return
    // TODO: Handle btns this.toggleAttribute('open', false)

    this.toggleAttribute('open', false)

    // event.stopPropagation() //NOTE: add this only if not nested, disposes all nicely if ommited
  }

  #handleTriggerClick = (evt: Event) => {
    debug(`${MenuView.name} ⚡️ ${evt?.type}`)

    this.toggleAttribute('open', true)
  }

  // intercept to modify open attr
  #handleDialogCancel: EventListener = (evt: Event) => {
    debug(`${MenuView.name} ⚡️ ${evt?.type}`)

    if (!evt.cancelable) return

    evt.preventDefault()

    this.toggleAttribute('open', false)
  }

  #handleDialogClose: EventListener = (evt: Event) => {
    debug(`${MenuView.name} ⚡️ ${evt?.type}`)

    this.toggleAttribute('open', this.#shadowRoot.querySelector('dialog')?.open ?? false)
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'menu-view': MenuView
  }
}
