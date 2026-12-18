import type { Locator, Page } from '@playwright/test'

/** What a `navigation-stack` looks like right now, as plain numbers, so a test can compare it in one line. */
export interface StackState {
  /** All pages: the root `scroll-view` plus one per pushed page. */
  pages: number
  /** Pushed `content-view`s (a sheet is not counted here). */
  contentViews: number
  /** Open `dialog[is=sheet-view]`s. */
  sheets: number
  /** Sheets that are modal (the browser's top layer). Equals `sheets` when they are really showing. */
  modalSheets: number
}

export const stackState = (page: Page): Promise<StackState> =>
  page.evaluate(() => ({
    pages: document.querySelectorAll('navigation-stack scroll-view').length,
    contentViews: document.querySelectorAll('navigation-stack content-view').length,
    sheets: document.querySelectorAll('navigation-stack dialog[is=sheet-view][open]').length,
    modalSheets: document.querySelectorAll('navigation-stack dialog[is=sheet-view]:modal').length,
  }))

/** Wait until every CSS transition and animation on the page has finished. The lib's transitions are plain CSS, so this is "the navigation is done". */
export const settled = (page: Page) => page.waitForFunction(() => 0 === document.getAnimations().length)

/** Classes the lib puts on pages and toolbars (in a `navigation-stack` or a `navigation-split-view`) while they transition (`fwn`, `fwnn`, `fwd`, `fwdd` forwards; `bwn`, `bwnn`, `bwd`, `bwdd` backwards). They must all be gone once the navigation is settled. */
export const transitionClasses = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const found = new Set<string>()
    for (const el of document.querySelectorAll('navigation-stack, navigation-stack *, navigation-split-view, navigation-split-view *'))
      for (const name of el.classList) if (/^(fw|bw)(n|nn|d|dd)$/.test(name)) found.add(name)
    return [...found].sort()
  })

/** The control of the page on top: the last matching one that is visible. Pages and sheets stack, so the newest is last. */
export const top = (page: Page, selector: string): Locator => page.locator(`${selector}:visible`).last()
