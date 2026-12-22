import { NavigationPath, startViewTransition } from '@swiftwc/ui/client'
// @ts-expect-error a CDN address has no types
import { defineElement } from 'https://cdn.jsdelivr.net/npm/@lordicon/element@1/+esm'
// @ts-expect-error a CDN address has no types
import lottie from 'https://cdn.jsdelivr.net/npm/lottie-web@5/+esm'

// Extras for the welcome app on top of the shared `../shared.mts`: the animated icon and "Start Over".

defineElement(lottie.loadAnimation) // registers <lord-icon>

// "Start Over" goes back to the first page.
document.addEventListener('click', async (evt) => {
  if (!(evt.target instanceof HTMLElement) || !evt.target.closest('.backtocontroller')) return

  // The last parent is the navigation-stack, so the one before it is the first pushed page: it holds all the others.
  const first = [...new NavigationPath(evt.target).parents()].at(-2)?.hydrate()

  if (first?.body) await startViewTransition(first.body, 'backwards', async () => first.component?.remove())
})
