import type { PickerSelectionEvent } from '@swiftwc/ui/events'
import { lifecycleObserver, NavigationPath, startViewTransition } from '@swiftwc/ui/client'
// @ts-expect-error a CDN address has no types
import { defineElement } from 'https://cdn.jsdelivr.net/npm/@lordicon/element@1/+esm'
// @ts-expect-error a CDN address has no types
import lottie from 'https://cdn.jsdelivr.net/npm/lottie-web@5/+esm'

// Extras for the welcome app on top of the shared `../shared.mts`: the animated icon, the theme picker and "Start Over".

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

// "Start Over" goes back to the first page.
document.addEventListener('click', async (evt) => {
  if (!(evt.target instanceof HTMLElement) || !evt.target.closest('.backtocontroller')) return

  // The last parent is the navigation-stack, so the one before it is the first pushed page: it holds all the others.
  const first = [...new NavigationPath(evt.target).parents()].at(-2)?.hydrate()

  if (first?.body) await startViewTransition(first.body, 'backwards', async () => first.component?.remove())
})
