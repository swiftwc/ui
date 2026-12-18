import { expect, test } from '../helpers/clean-page.ts'
import { settled } from '../helpers/stack.ts'
import { selectTabs, tabItem, tabViewState, tapTab } from '../helpers/tab-view.ts'
import { DESKTOP, isDesktop, isPhone, PHONE, TABLET, widthOf } from '../helpers/viewport.ts'

// Story: the `tab-view` on `books.html` (the reference for a More tab, see CLAUDE.md "tab-view").
// Tabs: home, search, more (a stack that hosts the overflow tabs customers, ns3, settings), reached as [more, customers] (parent first).
// The tab bar changes form with the viewport: phone = bottom bar with Home / Search / More, 800 = top bar with Home / Search, 1100 = sidebar listing every tab.

const PLACEMENT: Record<number, string> = { [PHONE]: 'bottom-bar', [TABLET]: 'top-bar', [DESKTOP]: 'sidebar' }

test.beforeEach(async ({ page }) => {
  await page.goto('/books.html')
  await expect.poll(async () => (await tabViewState(page)).selected).toEqual(['home'])
})

test('the tab bar takes the form of the viewport', async ({ page }, info) => {
  const state = await tabViewState(page)
  expect(state.placement).toBe(PLACEMENT[widthOf(info)])
  expect(state.shown, 'only the first tab is showing').toEqual(['home'])
})

test('tapping tab items switches the tab, and only the selected tab is showing', async ({ page }) => {
  for (const id of ['search', 'home', 'search']) {
    await tapTab(page, id)
    await settled(page)
    const state = await tabViewState(page)
    expect(state.selected, `after tapping ${id}`).toEqual([id])
    expect(state.shown, `after tapping ${id}`).toEqual([id])
    await expect(await tabItem(page, id)).toHaveAttribute('aria-selected', 'true')
  }
})

test('quickly switching back and forth ends on the last tab with nothing left half-shown', async ({ page }) => {
  // click from script so nothing waits for the previous tab to finish settling
  await page.evaluate(() => {
    const visible = (id: string) => [...document.querySelectorAll<HTMLElement>(`button[is=tab-item][value=${id}]`)].find((button) => button.checkVisibility() && button.getBoundingClientRect().width > 0)
    for (const id of ['search', 'home', 'search', 'home', 'search', 'home']) visible(id)?.click()
  })
  await settled(page)
  const state = await tabViewState(page)
  expect(state.selected).toEqual(['home'])
  expect(state.shown).toEqual(['home'])
})

test.describe('the More tab', () => {
  test.describe('on a phone', () => {
    test.beforeEach(({}, info) => test.skip(!isPhone(info), 'More only exists in the bottom bar'))

    test('More lists the overflow tabs, a row opens one inside More, and More again returns to its list', async ({ page }) => {
      await tapTab(page, 'more')
      await settled(page)
      expect((await tabViewState(page)).selected).toEqual(['more'])

      await page.locator('[id=more] > scroll-view button[data-tag=customers]:visible').click()
      await settled(page)
      const opened = await tabViewState(page)
      expect(opened.selected, 'parent first').toEqual(['more', 'customers'])
      expect(opened.shown, 'the More stack is the tab container showing').toEqual(['more'])
      await expect(page.locator('#customers'), 'and the nested tab inside it is visible').toBeVisible()

      await tapTab(page, 'more')
      await settled(page)
      expect((await tabViewState(page)).selected, 're-tapping More returns to the More list').toEqual(['more'])
    })
  })

  test.describe('on a larger screen', () => {
    test.beforeEach(({}, info) => test.skip(isPhone(info), 'the phone reaches overflow tabs through More'))

    test('a nested tab is reached directly', async ({ page }, info) => {
      if (isDesktop(info)) await tapTab(page, 'customers') // listed in the sidebar
      else await selectTabs(page, ['customers']) // the top bar only shows Home and Search
      await settled(page)
      expect((await tabViewState(page)).selected).toEqual(['more', 'customers'])
    })
  })
})

test.describe('resizing across layouts', () => {
  // Touch emulation of the phone project is what makes the 375 layout a phone layout, so resize from there only.
  test.beforeEach(({}, info) => test.skip(!isPhone(info), 'needs the phone project'))

  test('an open nested tab stays open through every layout and back', async ({ page }) => {
    await tapTab(page, 'more')
    await page.locator('[id=more] > scroll-view button[data-tag=customers]:visible').click()
    await settled(page)

    for (const [width, height, placement] of [[800, 800, 'top-bar'], [1100, 800, 'sidebar'], [375, 812, 'bottom-bar']] as const) {
      await page.setViewportSize({ width, height })
      await expect.poll(async () => (await tabViewState(page)).placement, `${width}px`).toBe(placement)
      expect((await tabViewState(page)).selected, `${width}px`).toEqual(['more', 'customers'])
    }
  })

  test('widening while the More list itself is showing falls back to the first tab', async ({ page }) => {
    await tapTab(page, 'more')
    await settled(page)
    expect((await tabViewState(page)).selected).toEqual(['more'])

    await page.setViewportSize({ width: 800, height: 800 })
    await expect.poll(async () => (await tabViewState(page)).selected).toEqual(['home'])
  })
})

test.describe('selecting tabs from code', () => {
  test('a nested tab on its own resolves its parent', async ({ page }) => {
    await selectTabs(page, ['customers'])
    await settled(page)
    expect((await tabViewState(page)).selected).toEqual(['more', 'customers'])
  })

  test('the wrong order throws and changes nothing', async ({ page }) => {
    await selectTabs(page, ['more', 'settings'])
    await settled(page)
    const before = await tabViewState(page)

    const message = await page.evaluate(() => {
      try {
        ;(document.querySelector('tab-view') as HTMLElement & { selectedTab: HTMLElement[] }).selectedTab = ['settings', 'more'].map((id) => document.getElementById(id) as HTMLElement)
      } catch (error) {
        return (error as Error).message
      }
      return ''
    })

    expect(message).toContain('must be in order of parent>child')
    expect(await tabViewState(page)).toEqual(before)
  })
})
