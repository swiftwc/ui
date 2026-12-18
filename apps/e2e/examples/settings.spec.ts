import { expect, test } from "../helpers/clean-page.ts";
import { settled, transitionClasses } from "../helpers/stack.ts";

// Story: `apps/examples/settings`, a split view whose sidebar lists the sections. Rows open pages one level deeper
// (Accessibility, then Hover Text), a button on that page opens a sheet, the search box swaps the list for "no results",
// and the Appearance page has a custom picker menu. At 375px the sidebar is the first screen, at larger widths it sits beside the pages.

const openPages = (page: import("@playwright/test").Page) =>
  page.evaluate(() =>
    [
      ...document.querySelectorAll<HTMLElement>(
        "navigation-split-view content-view [data-nav-path], navigation-split-view > [data-nav-path]",
      ),
    ]
      .map((el) => el.dataset.navPath ?? "")
      .sort(),
  );

const sheets = (page: import("@playwright/test").Page) =>
  page.evaluate(
    () => document.querySelectorAll("dialog[is=sheet-view][open]").length,
  );

const section = (page: import("@playwright/test").Page, name: string) =>
  page.locator(`#sidebar_stack [data-nav-destination="${name}"]`);
const onPage = (
  page: import("@playwright/test").Page,
  path: string,
  destination: string,
) =>
  page.locator(
    `[data-nav-path="${path}"] [data-nav-destination="${destination}"]`,
  );

test.beforeEach(async ({ page }) => {
  await page.goto("/settings/");
  await expect(
    page.locator("#sidebar_stack [data-nav-destination]"),
  ).toHaveCount(7);
});

test("starts with the list of sections and no page open", async ({ page }) => {
  expect(await openPages(page)).toEqual([]);
  await expect(section(page, "Accessibility")).toBeVisible();
});

test("a section opens its page, a row on it opens a deeper page, and back goes up one at a time", async ({
  page,
}) => {
  await section(page, "Accessibility").click();
  await settled(page);
  expect(await openPages(page)).toEqual(["Accessibility"]);

  await onPage(page, "Accessibility", "Zoom").click();
  await settled(page);
  expect(await openPages(page)).toEqual(["Accessibility", "Zoom"]);

  await page
    .locator('[data-nav-path="Zoom"] ~ * .back, [data-nav-path="Zoom"] .back')
    .last()
    .click();
  await settled(page);
  expect(await openPages(page)).toEqual(["Accessibility"]);
  expect(await transitionClasses(page)).toEqual([]);
});

test("a button on a page opens a sheet, and its back button closes it", async ({
  page,
}) => {
  await section(page, "Accessibility").click();
  await settled(page);
  await onPage(page, "Accessibility", "Hover Text").click();
  await settled(page);
  expect(await sheets(page)).toBe(0);

  await onPage(page, "Hover Text", "Hover Text Panel").click();
  await settled(page);
  expect(await sheets(page), "the sheet is open").toBe(1);
  expect(
    await page.evaluate(
      () => document.querySelectorAll("dialog[is=sheet-view]:modal").length,
    ),
    "and modal",
  ).toBe(1);

  await page.locator("dialog[is=sheet-view][open] .back").click();
  await settled(page);
  expect(await sheets(page)).toBe(0);
  expect(await transitionClasses(page)).toEqual([]);
});

test('searching swaps the list for "no results", and clearing brings the list back', async ({
  page,
}) => {
  const search = page.locator("input[is=search-view]");

  await search.fill("zzz");
  await expect(page.locator("#sidebar_stack content-unavailable")).toHaveCount(
    1,
  );
  await expect(
    page.locator("#sidebar_stack [data-nav-destination]"),
  ).toHaveCount(0);

  await search.fill("");
  await expect(
    page.locator("#sidebar_stack [data-nav-destination]"),
  ).toHaveCount(7);
  await expect(page.locator("#sidebar_stack content-unavailable")).toHaveCount(
    0,
  );
});

test("the custom picker menu on Appearance shows the chosen value", async ({
  page,
}) => {
  await section(page, "Appearance").click();
  await settled(page);

  const menu = page
    .locator('[data-nav-path="Appearance"] .custom-picker-menu')
    .first();
  await expect(menu.locator(":scope > [slot=label]")).toHaveAttribute(
    "data-selection",
    "Automatic",
  );

  await menu.locator(":scope > [slot=label]").click();
  await menu.locator(":scope > button[value]").nth(1).click();

  const chosen = await menu
    .locator(":scope > button[value]")
    .nth(1)
    .getAttribute("value");
  await expect(menu.locator(":scope > [slot=label]")).toHaveAttribute(
    "data-selection",
    chosen!,
  );
});
