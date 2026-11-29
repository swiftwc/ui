import { confirmationDialog } from '../buses/index.ts'
import { type ConfirmationReturnDetail } from '../events/index.ts'
import { CleanupRegistry } from '../internal/class/cleanup-registry.ts'
import { debug, isPointInRect, onoff, safeMatchMedia, touchGlassListeners } from '../internal/utils/index.ts'
import { DialogBase } from '../namespace-browser/base.ts'

/**
 * @summary A dialog that asks the user to confirm an action. Use it from the client module like `await confirmationDialog(trigger, 'Permanently erase the items in the Trash?')`.
 */
export class ConfirmationDialog extends DialogBase {
  static get observedAttributes() {
    return ['anchor']
  }

  constructor() {
    super()
  }

  static override polyfillDisconnectedCallback(el: ConfirmationDialog) {
    debug(`${ConfirmationDialog.name} ⚡️ disconnect`)

    const positionAnchor = el.style.getPropertyValue('position-anchor')

    document.querySelector<HTMLElement>(`[style*="${positionAnchor}"]`)?.style.removeProperty('anchor-name')
    el.style.removeProperty('position-anchor')

    CleanupRegistry.unregister(el)

    confirmationDialog.dispatchEvent(
      new CustomEvent<ConfirmationReturnDetail>('confirmation:return', {
        detail: { returnValue: el.returnValue, positionAnchor },
        bubbles: true,
        composed: true,
      })
    )
  }

  static override polyfillConnectedCallback(el: ConfirmationDialog) {
    debug(`${ConfirmationDialog.name} ⚡️ connect`)

    CleanupRegistry.register(
      el,
      onoff(
        [
          { types: 'click', listener: this.#handleDialogClick as EventListener },
          { types: 'close', listener: this.#handleDialogClose },
          { types: 'cancel', listener: this.#handleDialogCancel },
        ],
        el
      ).on()
    )

    CleanupRegistry.register(
      el,
      onoff(
        touchGlassListeners(
          el,
          (t) => t,
          ({ target }: PointerEvent) => {
            if (!(target instanceof HTMLElement)) return true

            if (target.matches('[is=confirmation-dialog]')) return false

            return true
          }
        ),
        el
      ).on()
    )

    debug(`${ConfirmationDialog.name} ⚡️ will-open`)

    el.removeAttribute('closing')

    el.scrollTop = 0

    el.returnValue = ''

    el.autofocus = true

    el.showModal()
  }

  static override polyfillAttributeChangedCallback([{ attributeName, target, oldValue }]: Pick<MutationRecord, 'attributeName' | 'oldValue' | 'target'>[]) {
    debug(`${ConfirmationDialog.name} ⚡️ attr-change [${attributeName}] ("${oldValue}" → "${(target as HTMLElement).getAttribute(attributeName ?? '')}")`)

    switch (attributeName) {
      case 'label':
        break
    }
  }

  static #handleDialogClick = (evt: PointerEvent) => {
    debug(`${ConfirmationDialog.name} ⚡️ ${evt?.type}`)

    const { target, currentTarget: dialog } = evt

    if (!(dialog instanceof HTMLDialogElement)) return

    if (!(target instanceof HTMLElement)) return

    if (target.matches('dialog') && !isPointInRect(evt.clientX, evt.clientY, dialog.getBoundingClientRect())) return dialog.requestClose() // click outside

    const button = target.closest<HTMLButtonElement>('button')
    if (!button) return

    button.scrollIntoView({
      behavior: safeMatchMedia('(prefers-reduced-motion: no-preference)').matches ? 'smooth' : 'instant',
      block: 'nearest',
      inline: 'nearest',
    })

    dialog.returnValue = button.value

    dialog.requestClose(button.value)

    evt.stopPropagation()
    evt.stopImmediatePropagation()
  }

  static #handleDialogCancel: EventListener = (evt: Event) => {
    debug(`${ConfirmationDialog.name} ⚡️ ${evt?.type}`)

    if (!evt.cancelable) return

    const { target } = evt
    if (!(target instanceof HTMLDialogElement)) return

    evt.preventDefault()

    target.inert = true

    debug(`${ConfirmationDialog.name} ⚡️ will-close`)

    target.setAttribute('closing', '')

    Promise.allSettled(target.getAnimations().map(({ finished }) => finished)).then(() => {
      if (!target.hasAttribute('closing')) return

      target?.close(target?.returnValue)

      target.removeAttribute('closing')
    })
  }

  static #handleDialogClose: EventListener = ({ type, target }: Event) => {
    debug(`${ConfirmationDialog.name} ⚡️ ${type}`)

    if (!(target instanceof HTMLDialogElement)) return

    target.remove()
  }
}
