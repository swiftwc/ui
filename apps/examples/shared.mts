import { lifecycleObserver, NavigationPath, queryInsertPosition, startViewTransition } from '@swiftwc/ui/client'

// Shared wiring for every example app (each page loads it with `<script type="module" src="../shared.mts">`).
// An app that needs more adds its own `main.mts` next to its `index.html` and loads it with a second script tag.
// Everything here is driven by markup (`data-nav-destination`, `data-nav-path`, `data-nav-initial`), so no app has to configure it.
// The library owns transitions and dialogs, so every page push and pop below goes through `startViewTransition`; this file only decides what to insert.

// The <template>s in <head> are the pages. Index them by the `data-nav-path` inside each.
const templates = new Map<string, HTMLTemplateElement>()
for (const tpl of document.querySelectorAll('template'))
  for (const el of tpl.content.querySelectorAll('[data-nav-path]')) templates.set(el.getAttribute('data-nav-path') ?? '', tpl)

const queryTemplate = (name?: string) => (name ? templates.get(name) : undefined)

function pushPage(path: NavigationPath, tpl: HTMLTemplateElement) {
  const position = queryInsertPosition(path.component)
  const sibling = 'beforebegin' === position ? 'previousElementSibling' : 'nextElementSibling'

  // Picking another row replaces the page that is already open.
  if (['CONTENT-VIEW', 'DIALOG'].includes(path.page?.[sibling]?.tagName ?? '')) path.page?.[sibling]?.remove()

  const page = (tpl.content.cloneNode(true) as DocumentFragment).firstElementChild
  if (page) path.page?.insertAdjacentElement(position, page)
}

function popPage(path: NavigationPath) {
  path.component?.remove()
}

// Taps that are still waiting for their page swap to settle.
let tapsInFlight = 0

// Marks the row of the open page (`aria-selected`) so the list highlights it.
const markSelectedRows = () => {
  // A tap has already decided the selection, and these events arrive a frame after the page changes. During quick taps they
  // would show the previous page's row again for a moment, so wait: this runs once more when the last tap has settled.
  if (tapsInFlight) return

  for (const el of document.querySelectorAll<HTMLElement>('[data-nav-destination]'))
    el.ariaSelected = `${Boolean(document.querySelector(`[data-nav-path="${CSS.escape(el.dataset.navDestination ?? '')}"]`))}`
}

for (const type of ['pageshow', 'pagehide']) lifecycleObserver.addEventListener(type, markSelectedRows)

// A tap changes the selection at once: the tapped row turns blue and the others turn back, with no fade on any of them
// (the lib's 300ms fade stays for everything else, such as going back).
const rowsWithoutFade = new Set<HTMLElement>()

const selectRow = (row: HTMLElement) => {
  for (const el of row.closest('list-view, [is=form-view]')?.querySelectorAll<HTMLElement>('[data-nav-destination]') ?? []) {
    el.style.transitionDuration = '0ms'
    rowsWithoutFade.add(el)
    el.ariaSelected = `${el === row}`
  }
}

// Once the last tap has settled, derive the selection from the open pages again, then bring the fade back a frame later.
const settleTap = () =>
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (--tapsInFlight) return

      markSelectedRows()
      requestAnimationFrame(() => {
        for (const el of rowsWithoutFade) el.style.removeProperty('transition-duration')
        rowsWithoutFade.clear()
      })
    })
  )

document.body.addEventListener('click', async (evt) => {
  if (!(evt.target instanceof HTMLElement)) return

  // A page's own back button (`class="back"` in its tool-bar). With `data-nav-destination` too, it opens that page
  // after going back (for example "Agree" in a sheet).
  if (evt.target.closest('.back')) {
    const path = new NavigationPath(evt.target).hydrate()
    const parent = [...path.parents()].at(0)?.hydrate()
    const next = queryTemplate(evt.target.closest<HTMLElement>('button[data-nav-destination]')?.dataset.navDestination)

    await startViewTransition(evt.target, 'backwards', async () => popPage(path))

    if (next && parent?.body) await startViewTransition(parent.body, 'forwards', async () => pushPage(parent, next))
    return
  }

  const row = evt.target.closest<HTMLElement>('button[data-nav-destination]')
  const tpl = queryTemplate(row?.dataset.navDestination)
  if (!row || !tpl) return

  tapsInFlight++
  selectRow(row)

  const path = new NavigationPath(evt.target).hydrate()
  try {
    await startViewTransition(evt.target, 'forwards', async () => pushPage(path, tpl))
  } finally {
    settleTap()
  }
})

// `data-nav-initial="london"` on a navigation-split-view opens those pages once at load,
// without a transition (SwiftUI would do this with a selection state).
for (const split of document.querySelectorAll<HTMLElement>('navigation-split-view[data-nav-initial]')) {
  let page = split.querySelector<HTMLElement>(':scope > [is=sidebar-view]')

  for (const name of (split.dataset.navInitial ?? '').split(/\s+/).filter(Boolean)) {
    const tpl = queryTemplate(name)
    if (!page || !tpl) break

    pushPage(new NavigationPath(page).hydrate(), tpl)
    page = split.querySelector<HTMLElement>(`[data-nav-path="${CSS.escape(name)}"]`) // the next level hangs off the page just added
  }
}

markSelectedRows()
