import type { PickerSelectionEvent } from '@swiftwc/ui/events'
import { lifecycleObserver, NavigationPath, startViewTransition } from '@swiftwc/ui/client'
// @ts-expect-error a CDN address has no types
import { defineElement } from 'https://cdn.jsdelivr.net/npm/@lordicon/element@1/+esm'
// @ts-expect-error a CDN address has no types
import lottie from 'https://cdn.jsdelivr.net/npm/lottie-web@5/+esm'

// Extras for the welcome app on top of the shared `../shared.mts`: the animated icon, the theme picker, the age range and "Start Over".

defineElement(lottie.loadAnimation) // registers <lord-icon>

// The theme picker: "light" or "dark" forces it, "auto" (no attribute) follows the system.
let theme = 'auto'

document.addEventListener('selection', (evt: PickerSelectionEvent) => {
  if (!(evt.target instanceof HTMLElement) || !evt.target.matches('.appearance')) return

  theme = evt.detail.selection

  const scheme = document.querySelector('color-scheme')
  for (const name of ['light', 'dark']) scheme?.toggleAttribute(name, name === theme)
})

// The page is built again from its <template> every time it opens, so put the current choice back.
lifecycleObserver.addEventListener('pageshow', () => document.querySelector('.appearance')?.setAttribute('selection', theme))

// "Agree" keeps the age range that opened the terms highlighted while the next page comes in, and for a moment after
// coming back, as iOS does. `active` is the library's own class for a pressed row, so it looks the same.
document.addEventListener('click', (evt) => {
  if (!(evt.target instanceof HTMLElement) || !evt.target.closest('[data-nav-destination="location"]')) return

  const terms = evt.target.closest('dialog')?.querySelector<HTMLElement>('[data-nav-path]')?.dataset.navPath

  for (const row of document.querySelectorAll<HTMLElement>('[data-nav-destination^="terms-"]'))
    row.classList.toggle('active', row.dataset.navDestination === terms)
})

// Back from that next page: let the row fade out (the library animates the colour change).
lifecycleObserver.addEventListener('pagehide', (evt) => {
  if (!(evt instanceof CustomEvent) || evt.detail.page.dataset.navPath !== 'location') return

  setTimeout(() => {
    for (const row of document.querySelectorAll('[data-nav-destination^="terms-"].active')) row.classList.remove('active')
  }, 400)
})

// A closing sheet hands focus back to the row that opened it, which leaves it looking tapped (seen in WebKit).
// Drop that focus after a mouse or touch close only: keyboard users need it to keep their place in the list.
let closedByPointer = false

document.addEventListener('click', (evt) => {
  closedByPointer = evt.detail > 0 // a keyboard "click" (Enter, Space) counts zero clicks
})

// `close` does not bubble, so listen in the capture phase.
document.addEventListener(
  'close',
  () => {
    if (closedByPointer && document.activeElement instanceof HTMLElement && document.activeElement.matches('[data-nav-destination^="terms-"]'))
      document.activeElement.blur()
  },
  true
)

// "Start Over" goes back to the first page.
document.addEventListener('click', async (evt) => {
  if (!(evt.target instanceof HTMLElement) || !evt.target.closest('.backtocontroller')) return

  // The last parent is the navigation-stack, so the one before it is the first pushed page: it holds all the others.
  const first = [...new NavigationPath(evt.target).parents()].at(-2)?.hydrate()

  if (first?.body) await startViewTransition(first.body, 'backwards', async () => first.component?.remove())
})
