import type { Locator, Page } from '@playwright/test'

export type TabBarPlacement = 'bottom-bar' | 'ornament' | 'top-bar' | 'sidebar'

export interface TabViewState {
  /** Where the tab bar sits right now; the lib picks it from the viewport. */
  placement: TabBarPlacement
  /** `selectedTab` as ids, parent first (`['more', 'customers']`). */
  selected: string[]
  /** Ids of the tab containers that are on screen (not `hidden`). Must always be exactly the last selected one. */
  shown: string[]
}

export const tabViewState = (page: Page): Promise<TabViewState> =>
  page.evaluate(() => {
    // `selectedTab` and `tabBarPlacement` are the public properties of the `tab-view` element
    const tabView = document.querySelector('tab-view') as HTMLElement & { selectedTab: HTMLElement[]; tabBarPlacement: string }
    return {
      placement: tabView.tabBarPlacement as TabBarPlacement,
      selected: tabView.selectedTab.map((tab) => tab.id),
      shown: [...tabView.querySelectorAll<HTMLElement>(':scope > navigation-stack, :scope > navigation-split-view')].filter((tab) => !tab.hidden).map((tab) => tab.id),
    }
  })

/**
 * The tab item for a tab id, wherever the bar is right now: in the sidebar when the placement is `sidebar`, else in the tab bar
 * (bottom, ornament or top). Asking the lib for the placement keeps the test free of breakpoint numbers.
 */
export async function tabItem(page: Page, value: string): Promise<Locator> {
  const { placement } = await tabViewState(page)
  const dialog = 'sidebar' === placement ? 'dialog[is=sidebar-view]' : 'dialog[is=tab-bar]'
  return page.locator(`${dialog} button[is=tab-item][value=${value}]`)
}

/** Tap a tab item like a person would. */
export async function tapTab(page: Page, value: string) {
  await (await tabItem(page, value)).click()
}

/** Select tabs from code through the controller (`selectedTab`), the way the lib wants it. Pass the ids parent first. */
export const selectTabs = (page: Page, ids: string[]) =>
  page.evaluate((ids) => {
    const tabView = document.querySelector('tab-view') as HTMLElement & { selectedTab: HTMLElement[] }
    tabView.selectedTab = ids.map((id) => document.getElementById(id) as HTMLElement)
  }, ids)
