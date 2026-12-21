import { expect, test } from "../helpers/clean-page.ts";
import { settled, top } from "../helpers/stack.ts";

// Story: the toolbars on `vkeyboard.html`. "deep" injects a chain of pages and sheets (apps/v1/stress.mts), and every one of
// them carries the same busy toolbar: icon button, menu-style picker, a menu with a button group, a disabled button,
// a group of two, and a search field. That is every kind of toolbar item in one place.
// Only the toolbar of the page on top shows. The ones under it are still in the page, just not on screen.

// The menu and picker popups never show in Playwright's WebKit (the menu gets its `open` attribute, but nothing is drawn, and a tap on
// an entry lands on the page under it). Chrome draws them. Not checked in real Safari yet, so it is marked "fixme" rather than skipped.
const popupsMissingInWebKit = (name: string) => name.endsWith("-webkit");

const SLOTS = [
  "top-bar-leading",
  "top-bar-leading",
  "top-bar-leading",
  "bottom-bar-leading",
  "bottom-bar-leading",
  "bottom-bar-trailing",
];

test.beforeEach(async ({ page }) => {
  await page.goto("/vkeyboard.html");
});

/** For every toolbar in the stack: which of its items are on screen. Document order = the deepest page first, the root last. */
const onScreen = (page: import("@playwright/test").Page) =>
  page.evaluate(() => {
    const { innerWidth: w, innerHeight: h } = window;
    return [...document.querySelectorAll("navigation-stack tool-bar")].map(
      (bar) => ({
        parent: bar.parentElement?.localName ?? "",
        slots: [
          ...bar.querySelectorAll(
            ":scope > tool-bar-item, :scope > tool-bar-item-group",
          ),
        ].map((item) => {
          const r = item.getBoundingClientRect();
          return {
            slot: item.slot,
            on:
              r.width > 0 &&
              r.height > 0 &&
              r.bottom > 0 &&
              r.top < h &&
              r.right > 0 &&
              r.left < w,
          };
        }),
      }),
    );
  });

test("only the toolbar of the page on top is on screen, and the one under it comes back after back", async ({
  page,
}) => {
  const rootBar = (await onScreen(page)).at(-1)!;
  expect(
    rootBar.slots.every((s) => s.on),
    "the root toolbar shows at first",
  ).toBe(true);

  await page.locator(".fww.dlg").click();
  await settled(page);

  const bars = await onScreen(page);
  const showing = bars.filter((bar) => bar.slots.some((s) => s.on));
  expect(
    showing.length,
    "the root and the pages under the top ones are covered",
  ).toBeLessThan(bars.length);
  expect(
    bars.at(-1)!.slots.some((s) => s.on),
    "the root toolbar is not on screen any more",
  ).toBe(false);
  expect(
    bars[0].slots.every((s) => s.on),
    "the toolbar of the top sheet shows in full",
  ).toBe(true);

  await top(page, ".bww").click();
  await settled(page);

  const after = await onScreen(page);
  expect(after).toHaveLength(1);
  expect(
    after[0].slots.every((s) => s.on),
    "the root toolbar is back",
  ).toBe(true);
});

test.describe("the toolbar on a deep page", () => {
  test.beforeEach(async ({ page }) => {
    await page.locator(".fww.dlg").click();
    await settled(page);
  });

  const bar = (page: import("@playwright/test").Page) =>
    page
      .locator("dialog[is=sheet-view][open]")
      .last()
      .locator(":scope > tool-bar");

  test("has each item in its slot", async ({ page }) => {
    const slots = await bar(page)
      .locator(":scope > tool-bar-item, :scope > tool-bar-item-group")
      .evaluateAll((items) => items.map((item) => item.slot));
    expect(slots).toEqual(SLOTS);
  });

  test("a button in a group stays inside it", async ({ page }) => {
    const groups = bar(page).locator(":scope > tool-bar-item-group");
    await expect(groups).toHaveCount(2);
    await expect(groups.nth(0).locator("tool-bar-item")).toHaveCount(3);
    await expect(groups.nth(1).locator("tool-bar-item")).toHaveCount(2);
  });

  test("a disabled button cannot be pressed", async ({ page }) => {
    await expect(bar(page).locator("button[disabled]")).toBeDisabled();
  });

  test("the search field keeps its value and takes typing", async ({
    page,
  }) => {
    const search = bar(page).locator("input[is=search-view]");
    await expect(search).toHaveValue(/^ssssss\d+$/);

    await search.fill("hello");
    await expect(search).toHaveValue("hello");
  });

  test("the menu opens with its entries and closes on a choice", async ({
    page,
  }, info) => {
    test.fixme(
      popupsMissingInWebKit(info.project.name),
      "popups are not drawn in Playwright WebKit",
    );
    const menu = bar(page).locator("tool-bar-item-group menu-view");
    await menu.locator(":scope > [slot=label]").click();

    const entries = menu.locator(":scope > button");
    await expect(entries).toHaveCount(8);
    await expect(entries.first()).toBeVisible();

    await entries.first().click();
    await expect(entries.first()).toBeHidden();
  });

  test("the picker lists its options and shows the chosen one", async ({
    page,
  }, info) => {
    test.fixme(
      popupsMissingInWebKit(info.project.name),
      "popups are not drawn in Playwright WebKit",
    );
    const picker = bar(page).locator("picker-view");
    await picker.click();

    await expect(
      bar(page).getByText("Very Generous").locator("visible=true"),
    ).toBeVisible();
    await bar(page).getByText("Standard").locator("visible=true").click();

    await expect(picker).toHaveAttribute("aria-current", "20");
  });
});
