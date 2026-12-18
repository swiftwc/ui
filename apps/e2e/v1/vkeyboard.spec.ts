import { expect, test } from '../helpers/clean-page.ts'
import { settled, stackState, top, transitionClasses } from '../helpers/stack.ts'
import { isPhone } from '../helpers/viewport.ts'

// Story: the `navigation-stack` on `vkeyboard.html`, driven like a person would.
// The buttons come from the demo wiring in `apps/v1/main.mts`: `.fw` pushes one page (from the 6th level on it is a sheet),
// `.bw` goes back one, `.bww` pops to the root, `.fww.dlg` ("deep") injects a whole chain ending in sheets, `.bww2` dismisses the top sheet.
// The numbers below describe what the page does today; a failure means the navigation behaviour changed.

const ROOT = { pages: 1, contentViews: 0, sheets: 0, modalSheets: 0 }

test.beforeEach(async ({ page }) => {
  await page.goto('/vkeyboard.html')
  expect(await stackState(page)).toEqual(ROOT)
})

test.describe('push and back, one page at a time', () => {
  test('each push adds a page, each back removes one, and the root comes back', async ({ page }) => {
    for (let depth = 1; depth <= 4; depth++) {
      await top(page, '.fw').click()
      await settled(page)
      expect(await stackState(page), `after push ${depth}`).toEqual({ ...ROOT, pages: 1 + depth, contentViews: depth })
    }

    for (let depth = 3; depth >= 0; depth--) {
      await top(page, '.bw').click()
      await settled(page)
      expect(await stackState(page), `after back to ${depth}`).toEqual({ ...ROOT, pages: 1 + depth, contentViews: depth })
    }
  })

  test('the transition runs, and leaves no transition class behind', async ({ page }) => {
    await top(page, '.fw').click()
    expect(await transitionClasses(page), 'while pushing').toEqual(expect.arrayContaining(['fwn', 'fwnn']))
    await settled(page)
    expect(await transitionClasses(page), 'after pushing').toEqual([])

    await top(page, '.bw').click()
    expect(await transitionClasses(page), 'while going back').toEqual(expect.arrayContaining(['bwn', 'bwnn']))
    await settled(page)
    expect(await transitionClasses(page), 'after going back').toEqual([])
  })

  test('the sixth level is a sheet, and going back closes it again', async ({ page }) => {
    for (let depth = 1; depth <= 5; depth++) {
      await top(page, '.fw').click()
      await settled(page)
    }
    expect(await stackState(page), 'five content pages, no sheet yet').toEqual({ ...ROOT, pages: 6, contentViews: 5 })

    await top(page, '.fw').click()
    await settled(page)
    expect(await stackState(page), 'sixth push opens a modal sheet').toEqual({ pages: 7, contentViews: 5, sheets: 1, modalSheets: 1 })

    await top(page, '.bw').click()
    await settled(page)
    expect(await stackState(page), 'back closes the sheet').toEqual({ ...ROOT, pages: 6, contentViews: 5 })
  })
})

test.describe('pop to root', () => {
  test('"end" jumps from deep inside straight back to the root', async ({ page }) => {
    for (let depth = 1; depth <= 3; depth++) {
      await top(page, '.fw').click()
      await settled(page)
    }
    await top(page, '.bww').click()
    await settled(page)
    expect(await stackState(page)).toEqual(ROOT)
    expect(await transitionClasses(page)).toEqual([])
  })
})

test.describe('interrupting a transition', () => {
  // The lib's transitions are plain CSS on purpose, so they can be cancelled mid-flight (see "Transitions" in CLAUDE.md).
  test('back pressed while a push is still moving turns around and settles at the root', async ({ page }) => {
    await top(page, '.fw').click()
    // click from script: Playwright's own click would wait for the moving page to hold still first, which is what we do not want here
    await top(page, '.bw').evaluate((button: HTMLElement) => button.click())
    await settled(page)
    expect(await stackState(page)).toEqual(ROOT)
    expect(await transitionClasses(page)).toEqual([])
  })

  test('a double click pushes one page, not two', async ({ page }) => {
    await top(page, '.fw').evaluate((button: HTMLElement) => {
      button.click()
      button.click()
    })
    await settled(page)
    expect(await stackState(page)).toEqual({ ...ROOT, pages: 2, contentViews: 1 })
  })
})

test.describe('deep jump and sheets', () => {
  test('"deep" injects the whole chain at once, ending in three nested sheets', async ({ page }) => {
    await page.locator('.fww.dlg').click()
    await settled(page)
    expect(await stackState(page)).toEqual({ pages: 12, contentViews: 8, sheets: 3, modalSheets: 3 })
    expect(await transitionClasses(page)).toEqual([])
  })

  test('a sheet cannot be dismissed with Escape or by clicking outside it', async ({ page }) => {
    await page.locator('.fww.dlg').click()
    await settled(page)
    const deep = await stackState(page)

    await page.keyboard.press('Escape')
    await page.mouse.click(2, 2)
    await settled(page)
    expect(await stackState(page)).toEqual(deep)
  })

  test('"of modal" dismisses the sheet, and "end" then returns to the root', async ({ page }) => {
    await page.locator('.fww.dlg').click()
    await settled(page)

    await top(page, '.bww2').click()
    await settled(page)
    expect(await stackState(page), 'one sheet is left after dismissing the top one').toEqual({ pages: 7, contentViews: 5, sheets: 1, modalSheets: 1 })

    await top(page, '.bww').click()
    await settled(page)
    expect(await stackState(page)).toEqual(ROOT)
    expect(await transitionClasses(page)).toEqual([])
  })

  // CLAUDE.md, "Sheets": full screen on a phone, a centered card on a large viewport.
  test('the sheet is full screen on a phone and a centered card on a larger screen', async ({ page }, info) => {
    await page.locator('.fww.dlg').click()
    await settled(page)

    const box = await page.locator('dialog[is=sheet-view]').first().evaluate((dialog) => {
      const { x, y, width, height } = dialog.getBoundingClientRect()
      return { x, y, width, height, viewportWidth: innerWidth, viewportHeight: innerHeight }
    })

    if (isPhone(info)) {
      expect(box).toMatchObject({ x: 0, y: 0, width: box.viewportWidth, height: box.viewportHeight })
    } else {
      expect(box.width, 'narrower than the viewport').toBeLessThan(box.viewportWidth)
      expect(box.x + box.width / 2, 'horizontally centered').toBeCloseTo(box.viewportWidth / 2, 0)
      expect(box.y + box.height / 2, 'vertically centered').toBeCloseTo(box.viewportHeight / 2, 0)
    }
  })
})
