import { expect, test } from "../helpers/clean-page.ts";
import { appPages } from "../helpers/pages.ts";

/** The roots an app page is allowed to start with, right after `<v-keyboard>` (see "App entry is fixed" in CLAUDE.md). */
const ROOT = "navigation-stack, navigation-split-view, tab-view";

/**
 * Smoke test: every page of an app loads, throws nothing and renders its root container.
 * Cheap, and it catches most breakage from a lib change.
 */
export function smokeTest(
  app: string,
  folder: string,
  { skip = [] as string[], focus = false } = {},
) {
  test.describe(`${app} smoke`, () => {
    for (const path of appPages(folder).filter((p) => !skip.includes(p))) {
      test(`/${path} loads`, async ({ page }) => {
        await page.goto(`/${path}`);
        await expect(page.locator(ROOT).first()).toBeVisible();
        await page.waitForLoadState("networkidle");
      });

      // Safari does not Tab to a plain <button> unless it has tabindex="0" (buttons that are `is=...` components set it themselves).
      // Chrome and Playwright's WebKit do, so only the markup can be checked here, and it is where Safari breaks.
      if (focus)
        test(`/${path} plain buttons can take focus`, async ({ page }) => {
          await page.goto(`/${path}`);
          await page.waitForLoadState("networkidle");
          const missing = await page.evaluate(() =>
            [
              ...document.querySelectorAll<HTMLElement>(
                "button:not([is]):not([tabindex]):not([disabled])",
              ),
            ]
              .filter((el) => !el.closest("template"))
              .map((el) => `${el.outerHTML.slice(0, 90)}`),
          );
          expect(missing).toEqual([]);
        });
    }
  });
}
