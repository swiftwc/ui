import { expect, test } from '../helpers/clean-page.ts'
import { settled, transitionClasses } from '../helpers/stack.ts'
import { backOf, pageRow, sidebarRow, splitViewState } from '../helpers/split-view.ts'
import { isDesktop, isPhone } from '../helpers/viewport.ts'

// Story: the `navigation-split-view` on `mail.html` (a sidebar with Inbox and Sent, pages pushed from it, no split-view attributes).
// What the lib does per width (CLAUDE.md, "navigation-split-view"):
//   375  one column: the sidebar is the first screen and every pushed page covers it, with a back button.
//   800  two columns: a fixed sidebar, the mailbox beside it; a pushed item replaces the mailbox on screen.
//   1100 three columns: sidebar | mailbox | item.
// Pixel widths are not asserted (the root font size differs between the touch and the desktop projects); the relations between the columns are.

test.beforeEach(async ({ page }) => {
  await page.goto('/mail.html')
  await expect.poll(async () => (await splitViewState(page)).sidebar.width).toBeGreaterThan(0)
})

test('starts on the sidebar alone, with nothing selected', async ({ page }, info) => {
  const state = await splitViewState(page)
  expect(state.pages).toEqual([])
  expect(state.selectedRows).toEqual([])
  expect(state.sidebar.onScreen).toBe(true)

  if (isPhone(info)) expect(state.sidebar.width, 'the sidebar is the whole screen').toBe(state.viewportWidth)
  else expect(state.sidebar.width, 'a fixed side panel').toBeLessThan(state.viewportWidth / 2)

  await expect(page.locator('navigation-split-view > sidebar-toggle'), 'no toggle without preferred-compact-column').toBeHidden()
})

test('picking a mailbox opens it and highlights its row', async ({ page }, info) => {
  await sidebarRow(page, 'inbox').click()
  await settled(page)

  const state = await splitViewState(page)
  expect(state.pages.map((p) => p.path)).toEqual(['inbox'])
  expect(state.selectedRows).toEqual(['inbox'])
  expect(state.pages[0]?.onScreen).toBe(true)
  expect(state.sidebar.onScreen, 'the sidebar stays beside the page, or is covered by it on a phone').toBe(!isPhone(info))
  expect(await transitionClasses(page)).toEqual([])
})

test('an item opens beside the mailbox on a wide screen and over it otherwise', async ({ page }, info) => {
  await sidebarRow(page, 'inbox').click()
  await settled(page)
  await pageRow(page, 'item1').click()
  await settled(page)

  const { pages, selectedRows, viewportWidth } = await splitViewState(page)
  const item = pages.find((p) => 'item1' === p.path)!
  const inbox = pages.find((p) => 'inbox' === p.path)!
  expect(selectedRows.sort()).toEqual(['inbox', 'item1'])
  expect(item.onScreen).toBe(true)

  if (isDesktop(info)) {
    expect(inbox.onScreen, 'the mailbox stays visible').toBe(true)
    expect(item.x, 'the item starts where the mailbox ends').toBe(inbox.x + inbox.width)
    expect(item.x + item.width, 'and fills the rest').toBe(viewportWidth)
  } else {
    expect(item.width, 'the item takes the whole width').toBe(viewportWidth)
    expect(inbox.onScreen, 'the mailbox is parked behind it').toBe(false)
  }
})

test('back goes one page at a time, out to the sidebar', async ({ page }, info) => {
  await sidebarRow(page, 'inbox').click()
  await settled(page)
  await pageRow(page, 'item1').click()
  await settled(page)

  await backOf(page, 'item1').click()
  await settled(page)
  let state = await splitViewState(page)
  expect(state.pages.map((p) => p.path), 'item gone, mailbox stays').toEqual(['inbox'])
  expect(state.pages[0]?.onScreen).toBe(true)
  expect(state.selectedRows).toEqual(['inbox'])

  await backOf(page, 'inbox').click()
  await settled(page)
  state = await splitViewState(page)
  expect(state.pages, 'mailbox gone').toEqual([])
  expect(state.selectedRows, 'nothing selected any more').toEqual([])
  expect(state.sidebar.onScreen, 'the sidebar is showing again').toBe(true)
  expect(await transitionClasses(page)).toEqual([])
})

test.describe('with the sidebar beside the page', () => {
  test.beforeEach(({}, info) => test.skip(isPhone(info), 'on a phone the sidebar is covered by the page'))

  test('picking another mailbox replaces the pages, item included', async ({ page }) => {
    await sidebarRow(page, 'inbox').click()
    await settled(page)
    await pageRow(page, 'item1').click()
    await settled(page)

    await sidebarRow(page, 'sent').click()
    await settled(page)
    const state = await splitViewState(page)
    expect(state.pages.map((p) => p.path)).toEqual(['sent'])
    expect(state.selectedRows).toEqual(['sent'])
  })

  test('quickly switching mailboxes ends on the last one with a single page', async ({ page }) => {
    // click from script so nothing waits for the previous page to finish settling
    await page.evaluate(() => {
      for (const mailbox of ['inbox', 'sent', 'inbox', 'sent', 'inbox']) document.querySelector<HTMLElement>(`navigation-split-view > [is=sidebar-view] [data-nav-destination=${mailbox}]`)?.click()
    })
    await settled(page)
    const state = await splitViewState(page)
    expect(state.pages.map((p) => p.path)).toEqual(['inbox'])
    expect(state.selectedRows).toEqual(['inbox'])
    expect(await transitionClasses(page)).toEqual([])
  })
})

test.describe('resizing', () => {
  // Touch emulation of the phone project is what makes 375 a phone layout, so resize from there only.
  test.beforeEach(({}, info) => test.skip(!isPhone(info), 'needs the phone project'))

  test('an open item keeps its pages through every layout and back', async ({ page }) => {
    await sidebarRow(page, 'inbox').click()
    await settled(page)
    await pageRow(page, 'item1').click()
    await settled(page)

    for (const [width, height, columns] of [[1100, 800, 3], [800, 800, 1], [375, 812, 1]] as const) {
      await page.setViewportSize({ width, height })
      await expect.poll(async () => (await splitViewState(page)).pages.find((p) => 'item1' === p.path)?.onScreen, `${width}px`).toBe(true)

      const { pages, selectedRows, viewportWidth } = await splitViewState(page)
      expect(pages.map((p) => p.path).sort(), `${width}px`).toEqual(['inbox', 'item1'])
      expect(selectedRows.sort(), `${width}px`).toEqual(['inbox', 'item1'])
      const inbox = pages.find((p) => 'inbox' === p.path)!
      expect(inbox.onScreen, `${width}px: mailbox beside the item only with three columns`).toBe(3 === columns)
      if (3 !== columns) expect(pages.find((p) => 'item1' === p.path)!.width, `${width}px`).toBe(viewportWidth)
    }
  })
})
