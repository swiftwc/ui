import { lifecycleObserver, NavigationPath, queryInsertPosition, startViewTransition } from '@swiftwc/ui/client'

// Shared wiring for every example app (each page loads it with `<script type="module" src="../main.mts">`).
// An app that needs more adds its own `app.mts` next to its `index.html` and loads it with a second script tag.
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

// Marks the row of the open page (`aria-selected`) so the list highlights it.
const markSelectedRows = () => {
  for (const el of document.querySelectorAll<HTMLElement>('[data-nav-destination]'))
    el.ariaSelected = `${Boolean(document.querySelector(`[data-nav-path="${CSS.escape(el.dataset.navDestination ?? '')}"]`))}`
}

for (const type of ['pageshow', 'pagehide']) lifecycleObserver.addEventListener(type, markSelectedRows)

// Those events arrive a frame after the page changes, so on a tap the list would still show the old row for a moment.
// Highlight the tapped row right away; the events above keep it right for everything else (back, the initial page).
const selectRow = (row: HTMLElement) => {
  for (const el of row.closest('list-view')?.querySelectorAll<HTMLElement>('[data-nav-destination]') ?? []) el.ariaSelected = `${el === row}`
}

document.body.addEventListener('click', async (evt) => {
  if (!(evt.target instanceof HTMLElement)) return

  // A page's own back button (`class="back"` in its tool-bar).
  if (evt.target.closest('.back')) {
    const path = new NavigationPath(evt.target).hydrate()
    await startViewTransition(evt.target, 'backwards', async () => popPage(path))
    return
  }

  const row = evt.target.closest<HTMLElement>('button[data-nav-destination]')
  const tpl = queryTemplate(row?.dataset.navDestination)
  if (!row || !tpl) return

  selectRow(row)

  const path = new NavigationPath(evt.target).hydrate()
  await startViewTransition(evt.target, 'forwards', async () => pushPage(path, tpl))

  // The sidebar is a drawer on small screens: close it once a city is picked.
  row.closest('[is=sidebar-view]')?.closest('dialog')?.close()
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
