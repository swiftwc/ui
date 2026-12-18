import type { Locator, Page } from '@playwright/test'

export interface PageBox {
  /** `data-nav-path` of the page. */
  path: string
  x: number
  width: number
  /** On screen: its left edge is inside the viewport (a page parked behind another sits at a negative x). */
  onScreen: boolean
}

export interface SplitViewState {
  /** Pushed pages (`content-view` > `scroll-view`), in DOM order. In a split view the newest comes first, because pages are inserted before the sidebar. */
  pages: PageBox[]
  /** `data-nav-destination` of every selected row (`aria-selected=true`), in the sidebar and in pushed pages. */
  selectedRows: string[]
  /** The sidebar's own page (its `scroll-view`), the list of mailboxes. */
  sidebar: Omit<PageBox, 'path'>
  viewportWidth: number
}

export const splitViewState = (page: Page): Promise<SplitViewState> =>
  page.evaluate(() => {
    const splitView = document.querySelector('navigation-split-view') as HTMLElement
    const box = (el: Element) => {
      const { x, width } = el.getBoundingClientRect()
      return { x: Math.round(x), width: Math.round(width), onScreen: (el as HTMLElement).checkVisibility({ opacityProperty: true }) && width > 0 && x >= -1 && x < innerWidth }
    }
    return {
      pages: [...splitView.querySelectorAll<HTMLElement>('content-view > scroll-view')].map((view) => ({ path: view.dataset.navPath ?? '', ...box(view) })),
      selectedRows: [...splitView.querySelectorAll<HTMLElement>('[data-nav-destination][aria-selected=true]')].map((row) => row.dataset.navDestination ?? ''),
      sidebar: box(splitView.querySelector(':scope > [is=sidebar-view] > scroll-view') as Element),
      viewportWidth: innerWidth,
    }
  })

/** A row of the sidebar list, like "Inbox". */
export const sidebarRow = (page: Page, destination: string): Locator => page.locator(`navigation-split-view > [is=sidebar-view] [data-nav-destination=${destination}]`)

/** A row inside a pushed page, like "Item 1". Only the visible one counts. */
export const pageRow = (page: Page, destination: string): Locator => page.locator(`navigation-split-view content-view [data-nav-destination=${destination}]:visible`).first()

/**
 * The back button of one pushed page, found through its `data-nav-path`.
 * "The last back button" is wrong here: pages are inserted before the sidebar, so the newest page comes first in the DOM.
 */
export const backOf = (page: Page, path: string): Locator => page.locator(`content-view:has(> scroll-view[data-nav-path=${path}]) > tool-bar .back`)
