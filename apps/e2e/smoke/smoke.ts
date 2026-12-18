import { expect, test } from '../helpers/clean-page.ts'
import { appPages } from '../helpers/pages.ts'

/** The roots an app page is allowed to start with, right after `<v-keyboard>` (see "App entry is fixed" in CLAUDE.md). */
const ROOT = 'navigation-stack, navigation-split-view, tab-view'

/**
 * Smoke test: every page of an app loads, throws nothing and renders its root container.
 * Cheap, and it catches most breakage from a lib change.
 */
export function smokeTest(app: string, folder: string, { skip = [] as string[] } = {}) {
  test.describe(`${app} smoke`, () => {
    for (const path of appPages(folder).filter((p) => !skip.includes(p))) {
      test(`/${path} loads`, async ({ page }) => {
        await page.goto(`/${path}`)
        await expect(page.locator(ROOT).first()).toBeVisible()
        await page.waitForLoadState('networkidle')
      })
    }
  })
}
