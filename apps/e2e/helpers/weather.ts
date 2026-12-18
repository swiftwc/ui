import type { Locator, Page, TestInfo } from '@playwright/test'
import { settled } from './stack.ts'
import { isPhone } from './viewport.ts'

export interface WeatherState {
  /** `data-nav-path` of every page in the main area. Exactly one when the app is healthy. */
  pages: string[]
  /** City rows with `aria-selected=true`. */
  selected: string[]
  drawer: {
    /** The sidebar `dialog` is open (on a phone: showing as a modal drawer). */
    open: boolean
    modal: boolean
    x: number
    width: number
  }
  mainWidth: number
  viewportWidth: number
  outerToggle: boolean
  innerToggle: boolean
}

export const weatherState = (page: Page): Promise<WeatherState> =>
  page.evaluate(() => {
    const split = document.querySelector('navigation-split-view') as HTMLElement
    const drawer = split.querySelector(':scope > dialog[is=sidebar-view]') as HTMLDialogElement
    const shown = (el: Element | null) => !!el && getComputedStyle(el).display !== 'none'
    const box = drawer.getBoundingClientRect()
    const pages = [...split.querySelectorAll<HTMLElement>('content-view > scroll-view')]
    return {
      pages: pages.map((view) => view.dataset.navPath ?? ''),
      selected: [...drawer.querySelectorAll<HTMLElement>('[data-nav-destination][aria-selected=true]')].map((row) => row.dataset.navDestination ?? ''),
      drawer: { open: drawer.open, modal: drawer.matches(':modal'), x: Math.round(box.x), width: Math.round(box.width) },
      mainWidth: Math.round(pages[0]?.getBoundingClientRect().width ?? 0),
      viewportWidth: innerWidth,
      outerToggle: shown(split.querySelector(':scope > sidebar-toggle')),
      innerToggle: shown(drawer.querySelector('tool-bar sidebar-toggle')),
    }
  })

/** The toggle that opens the drawer (top left of the main area). */
export const openToggle = (page: Page): Locator => page.locator('navigation-split-view > sidebar-toggle button')

/** The toggle in the drawer's own toolbar, which dismisses it. */
export const closeToggle = (page: Page): Locator => page.locator('navigation-split-view > dialog[is=sidebar-view] tool-bar sidebar-toggle button')

export const cityRow = (page: Page, city: string): Locator => page.locator(`navigation-split-view > dialog[is=sidebar-view] [data-nav-destination=${city}]`)

export async function openDrawer(page: Page) {
  await openToggle(page).click()
  await settled(page)
}

/** Pick a city like a person would: on a phone open the drawer first, on a larger screen the list is already there. */
export async function pickCity(page: Page, info: TestInfo, city: string) {
  if (isPhone(info)) await openDrawer(page)
  await cityRow(page, city).click()
  await settled(page)
}
