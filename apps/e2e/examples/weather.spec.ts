import { expect, test } from '../helpers/clean-page.ts'
import { settled, transitionClasses } from '../helpers/stack.ts'
import { isPhone } from '../helpers/viewport.ts'
import { cityRow, closeToggle, openDrawer, pickCity, weatherState } from '../helpers/weather.ts'

// Story: the weather example (`apps/examples/weather`): a `navigation-split-view` with `preferred-compact-column="detail"`.
//   Phone (< 43rem): the current city fills the screen; the city list is a drawer parked off screen, opened by the toggle at the top left.
//   From 43rem up:   the list is a fixed floating sidebar and the city fills the whole width behind it; no toggles.
// It opens on London (`data-nav-initial`), and picking a city replaces the main page. The example closes the drawer after a pick itself.

test.beforeEach(async ({ page }) => {
  await page.goto('/weather/')
  await expect.poll(async () => (await weatherState(page)).pages).toEqual(['london'])
})

test('opens on London, highlighted in the list', async ({ page }) => {
  const state = await weatherState(page)
  expect(state.pages).toEqual(['london'])
  expect(state.selected).toEqual(['london'])
  expect(state.mainWidth, 'the city fills the whole width, the sidebar floats over it').toBe(state.viewportWidth)
  await expect(page.locator('navigation-split-view detail-placeholder'), 'the "select a city" placeholder is hidden once a city is open').toHaveCSS('visibility', 'collapse')
})

test('the list is a drawer on a phone and a fixed sidebar beside the city otherwise', async ({ page }, info) => {
  const { drawer, outerToggle, innerToggle, viewportWidth } = await weatherState(page)

  if (isPhone(info)) {
    expect(drawer.x + drawer.width, 'parked off screen to the left').toBeLessThanOrEqual(0)
    expect(drawer.open).toBe(false)
    expect(outerToggle, 'the toggle that opens it').toBe(true)
  } else {
    expect(drawer.x, 'on screen from the start').toBeGreaterThanOrEqual(0)
    expect(drawer.x + drawer.width, 'a side panel, not the whole screen').toBeLessThan(viewportWidth / 2)
    expect(outerToggle, 'no toggle on the page').toBe(false)
    expect(innerToggle, 'and none in the sidebar either: nothing to dismiss').toBe(false)
  }
})

test.describe('the drawer on a phone', () => {
  test.beforeEach(({}, info) => test.skip(!isPhone(info), 'the drawer only exists on a phone'))

  test('the toggle opens it as a modal on screen', async ({ page }) => {
    await openDrawer(page)
    const { drawer } = await weatherState(page)
    expect(drawer).toMatchObject({ open: true, modal: true })
    expect(drawer.x, 'slid in from the left edge').toBeGreaterThanOrEqual(0)
  })

  for (const [name, dismiss] of [
    ['the toggle in its own toolbar', (page: import('@playwright/test').Page) => closeToggle(page).click()],
    ['Escape', (page: import('@playwright/test').Page) => page.keyboard.press('Escape')],
    ['tapping outside it', (page: import('@playwright/test').Page) => page.mouse.click(360, 400)],
  ] as const) {
    test(`${name} closes it again, sliding out to the left`, async ({ page }) => {
      await openDrawer(page)
      await dismiss(page)
      await settled(page)
      const { drawer, pages } = await weatherState(page)
      expect(drawer.open).toBe(false)
      expect(drawer.x + drawer.width, 'parked off screen again').toBeLessThanOrEqual(0)
      expect(pages, 'the city is untouched').toEqual(['london'])
      expect(await transitionClasses(page)).toEqual([])
    })
  }

  test('picking a city opens it and closes the drawer', async ({ page }, info) => {
    await pickCity(page, info, 'tokyo')
    await expect.poll(async () => (await weatherState(page)).drawer.open).toBe(false)
    const state = await weatherState(page)
    expect(state.pages).toEqual(['tokyo'])
    expect(state.selected).toEqual(['tokyo'])
    expect(state.mainWidth).toBe(state.viewportWidth)
  })
})

test('picking cities one after another always leaves one page, with the list following', async ({ page }, info) => {
  for (const city of ['tokyo', 'cupertino', 'london', 'tokyo']) {
    await pickCity(page, info, city)
    await expect.poll(async () => (await weatherState(page)).pages, city).toEqual([city])
    const state = await weatherState(page)
    expect(state.mainWidth, city).toBe(state.viewportWidth)
    if (!isPhone(info)) expect(state.drawer.x, 'the sidebar stays put').toBeGreaterThanOrEqual(0)
  }
  expect(await transitionClasses(page)).toEqual([])
})

test('switching cities quickly ends on the last one', async ({ page }) => {
  // click from script so nothing waits for the previous page to settle (the rows are clickable even inside the parked drawer)
  await page.evaluate(() => {
    for (const city of ['tokyo', 'cupertino', 'tokyo', 'cupertino', 'london', 'tokyo']) document.querySelector<HTMLElement>(`navigation-split-view > dialog[is=sidebar-view] [data-nav-destination=${city}]`)?.click()
  })
  await settled(page)
  await expect.poll(async () => (await weatherState(page)).pages).toEqual(['tokyo'])
  expect((await weatherState(page)).selected).toEqual(['tokyo'])
  expect(await transitionClasses(page)).toEqual([])
})

test('the list highlights the tapped city in the same turn as the tap', async ({ page }) => {
  // click and read in one script turn, before any frame or lifecycle event can run
  const selectedRightAfterTap = await cityRow(page, 'tokyo').evaluate((row: HTMLElement) => {
    row.click()
    return [...document.querySelectorAll<HTMLElement>('navigation-split-view > dialog[is=sidebar-view] [data-nav-destination][aria-selected=true]')].map((el) => el.dataset.navDestination)
  })
  expect(selectedRightAfterTap).toEqual(['tokyo'])

  await settled(page)
  expect((await weatherState(page)).pages).toEqual(['tokyo'])
})

test('picking the city that is already open changes nothing', async ({ page }, info) => {
  await pickCity(page, info, 'london')
  const state = await weatherState(page)
  expect(state.pages).toEqual(['london'])
  expect(state.selected).toEqual(['london'])
})

test.describe('resizing', () => {
  // Touch emulation of the phone project is what makes 375 a phone layout, so resize from there only.
  test.beforeEach(({}, info) => test.skip(!isPhone(info), 'needs the phone project'))

  test('the drawer becomes the fixed sidebar when widened, and a drawer again when narrowed', async ({ page }, info) => {
    await pickCity(page, info, 'cupertino')
    await expect.poll(async () => (await weatherState(page)).drawer.open).toBe(false)

    await openDrawer(page)
    await page.setViewportSize({ width: 800, height: 800 })
    await expect.poll(async () => (await weatherState(page)).outerToggle, 'wide').toBe(false)
    await expect.poll(async () => (await weatherState(page)).drawer.open, 'the modal drawer is closed by widening').toBe(false)
    let state = await weatherState(page)
    expect(state.drawer.x, 'and the list is now the sidebar, on screen').toBeGreaterThanOrEqual(0)
    expect(state.pages).toEqual(['cupertino'])

    await page.setViewportSize({ width: 375, height: 812 })
    await expect.poll(async () => (await weatherState(page)).outerToggle, 'narrow').toBe(true)
    await expect.poll(async () => { const { drawer } = await weatherState(page); return drawer.x + drawer.width }, 'parked off screen again').toBeLessThanOrEqual(0)
    state = await weatherState(page)
    expect(state.pages, 'the city survived both resizes').toEqual(['cupertino'])
    expect(state.selected).toEqual(['cupertino'])
  })
})
